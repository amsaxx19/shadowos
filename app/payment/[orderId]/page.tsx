import { createClient } from "@/lib/supabase/server"
import { notFound } from "next/navigation"
import { PaymentSimulator } from "./payment-simulator"
import { MidtransPayment } from "@/components/midtrans-payment"
import { createMidtransSnapToken } from "../actions-snap"

export default async function PaymentPage({ params }: { params: Promise<{ orderId: string }> }) {
    const { orderId } = await params
    
    // Mock Data Fallback (for testing)
    if (orderId.startsWith('mock-')) {
        return (
            <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
                <PaymentSimulator
                    orderId={orderId}
                    amount={150000}
                    customerName={"Guest Simulation"}
                />
            </div>
        )
    }

    const supabase = await createClient()

    const { data: order } = await supabase
        .from('orders')
        .select(`
            *,
            products:product_id (*)
        `)
        .eq('id', orderId)
        .single()

    if (!order) {
        notFound()
    }

    // Check if order is already paid
    if (order.status === 'paid') {
        return (
            <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
                <div className="text-center">
                    <h1 className="text-2xl font-bold text-green-600 mb-2">✓ Payment Complete</h1>
                    <p className="text-gray-600">This order has already been paid.</p>
                </div>
            </div>
        )
    }

    const product = order.products

    // Generate Midtrans Snap Token
    let snapToken: string | undefined
    try {
        const result = await createMidtransSnapToken(orderId)
        snapToken = result.snapToken
    } catch (error) {
        console.error("Failed to create snap token:", error)
    }

    return (
        <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
            <MidtransPayment
                orderId={order.id}
                amount={order.amount}
                customerName={order.customer_name || "Guest"}
                customerEmail={order.customer_email || ""}
                productName={product?.title || "Product"}
                snapToken={snapToken}
            />
        </div>
    )
}
