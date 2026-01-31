import { createAdminClient } from "@/lib/supabase/admin"
import { distributeRevenue } from "@/lib/revenue-logic"
import { NextRequest, NextResponse } from "next/server"
import crypto from "crypto"

/**
 * Midtrans Webhook Handler
 * 
 * This endpoint receives payment notifications from Midtrans
 * and updates order status, distributes revenue, etc.
 * 
 * URL: /api/webhook/midtrans
 * Method: POST
 */

export async function POST(request: NextRequest) {
  try {
    // Get the raw body
    const rawBody = await request.text()
    const notification = JSON.parse(rawBody)

    // Verify signature (security)
    const serverKey = process.env.MIDTRANS_SERVER_KEY
    if (!serverKey) {
      console.error("MIDTRANS_SERVER_KEY not configured")
      return NextResponse.json({ error: "Server not configured" }, { status: 500 })
    }

    // Midtrans signature verification
    const signatureKey = notification.signature_key
    const orderId = notification.order_id
    const statusCode = notification.status_code
    const grossAmount = notification.gross_amount

    const expectedSignature = crypto
      .createHash("sha512")
      .update(`${orderId}${statusCode}${grossAmount}${serverKey}`)
      .digest("hex")

    if (signatureKey !== expectedSignature) {
      console.error("Invalid signature", { received: signatureKey, expected: expectedSignature })
      return NextResponse.json({ error: "Invalid signature" }, { status: 403 })
    }

    const supabase = createAdminClient()

    // Extract transaction details
    const transactionStatus = notification.transaction_status
    const fraudStatus = notification.fraud_status

    console.log("Midtrans webhook received:", {
      orderId,
      transactionStatus,
      fraudStatus,
      timestamp: new Date().toISOString()
    })

    // Only process if payment is successful
    const isSuccess = transactionStatus === "capture" || transactionStatus === "settlement"
    const isChallenge = transactionStatus === "challenge"
    const isFailure = ["deny", "cancel", "expire"].includes(transactionStatus)

    if (isSuccess && fraudStatus === "accept") {
      // Payment successful - process order
      await processSuccessfulPayment(supabase, orderId, notification)
    } else if (isChallenge) {
      // Payment under review (fraud check)
      await updateOrderStatus(supabase, orderId, "pending_review", notification)
    } else if (isFailure) {
      // Payment failed
      await updateOrderStatus(supabase, orderId, "failed", notification)
    }

    // Always return 200 to Midtrans (acknowledge receipt)
    return NextResponse.json({ status: "OK" })

  } catch (error) {
    console.error("Webhook error:", error)
    // Return 200 anyway to prevent Midtrans retries
    // (we'll handle errors internally)
    return NextResponse.json({ status: "OK" })
  }
}

async function processSuccessfulPayment(
  supabase: ReturnType<typeof createAdminClient>,
  orderId: string,
  notification: any
) {
  // Check if order already processed (idempotency)
  const { data: existingOrder } = await supabase
    .from("orders")
    .select("status")
    .eq("id", orderId)
    .single()

  if (existingOrder?.status === "paid") {
    console.log("Order already processed:", orderId)
    return
  }

  // Update order status
  const { error: updateError } = await supabase
    .from("orders")
    .update({
      status: "paid",
      paid_at: new Date().toISOString(),
      transaction_id: notification.transaction_id,
      payment_type: notification.payment_type,
      metadata: notification
    })
    .eq("id", orderId)

  if (updateError) {
    console.error("Failed to update order:", updateError)
    throw updateError
  }

  // Distribute revenue to creator and operator
  await distributeRevenue(orderId)

  // Send email notification (TODO: implement email)
  console.log("Payment processed successfully:", orderId)
}

async function updateOrderStatus(
  supabase: ReturnType<typeof createAdminClient>,
  orderId: string,
  status: string,
  notification: any
) {
  const { error } = await supabase
    .from("orders")
    .update({
      status,
      metadata: notification
    })
    .eq("id", orderId)

  if (error) {
    console.error(`Failed to update order to ${status}:`, error)
  }
}

// Disable body parsing for raw body access
export const config = {
  api: {
    bodyParser: false
  }
}
