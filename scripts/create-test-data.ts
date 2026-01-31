// Test script untuk create product dan order
import dotenv from 'dotenv'
dotenv.config({ path: '.env.local' })

import { createAdminClient } from '../lib/supabase/admin'

async function createTestData() {
    const supabase = createAdminClient()

    // First, let's check the schema and get an actual existing product
    const { data: existingProducts, error: schemaError } = await supabase
        .from('products')
        .select('*')
        .limit(1)

    if (schemaError) {
        console.error('Schema error:', schemaError)
        return
    }

    console.log('Existing products:', existingProducts)

    if (!existingProducts || existingProducts.length === 0) {
        console.error('No products found in database!')
        return
    }

    const existingProductId = existingProducts[0].id

    // Create test order using existing product
    const { data: order, error: orderError } = await supabase
        .from('orders')
        .insert({
            product_id: existingProductId,
            amount: 50000,
            customer_email: 'test@example.com',
            customer_name: 'Test Customer',
            status: 'pending'
        })
        .select()
        .single()

    if (orderError) {
        console.error('Error creating order:', orderError)
        return
    }

    console.log('\n✅ Test data created successfully!')
    console.log('Product ID:', existingProductId)
    console.log('Order ID:', order.id)
    console.log('\nTest URL: http://localhost:3000/payment/' + order.id)
}

createTestData()
