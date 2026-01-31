'use server'

import { createMidtransTransaction } from "@/lib/midtrans"
import { createClient } from "@/lib/supabase/server"

export async function createMidtransSnapToken(orderId: string) {
    const supabase = await createClient()

    // Fetch order with product details
    const { data: order, error } = await supabase
        .from('orders')
        .select(`
            *,
            products:product_id (*)
        `)
        .eq('id', orderId)
        .single()

    if (error || !order) {
        console.error("Order not found:", error)
        throw new Error("Order not found")
    }

    const product = order.products

    // Create Midtrans transaction
    try {
        const snapToken = await createMidtransTransaction({
            orderId: order.id,
            amount: order.amount,
            customerDetails: {
                firstName: order.customer_name || "Customer",
                email: order.customer_email || "customer@example.com",
                phone: order.customer_phone || ""
            },
            itemDetails: [
                {
                    id: product.id,
                    price: product.price,
                    quantity: 1,
                    name: product.title
                }
            ]
        })

        return { snapToken }
    } catch (error) {
        console.error("Failed to create Midtrans transaction:", error)
        throw new Error("Failed to initialize payment")
    }
}
