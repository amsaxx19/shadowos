'use client'

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Loader2 } from "lucide-react"
import { toast } from "sonner"

declare global {
    interface Window {
        snap: any
    }
}

interface MidtransPaymentProps {
    orderId: string
    amount: number
    customerName: string
    customerEmail: string
    productName: string
    snapToken?: string
}

export function MidtransPayment({ 
    orderId, 
    amount, 
    customerName, 
    customerEmail,
    productName,
    snapToken 
}: MidtransPaymentProps) {
    const [isLoading, setIsLoading] = useState(false)
    const [snapLoaded, setSnapLoaded] = useState(false)

    // Load Midtrans Snap.js
    useEffect(() => {
        if (window.snap) {
            setSnapLoaded(true)
            return
        }

        const script = document.createElement('script')
        script.src = process.env.NEXT_PUBLIC_MIDTRANS_IS_PRODUCTION === 'true' 
            ? 'https://app.midtrans.com/snap/snap.js'
            : 'https://app.sandbox.midtrans.com/snap/snap.js'
        script.setAttribute('data-client-key', process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY || '')
        script.onload = () => setSnapLoaded(true)
        script.onerror = () => toast.error("Failed to load payment gateway")
        document.head.appendChild(script)

        return () => {
            document.head.removeChild(script)
        }
    }, [])

    const handlePayment = async () => {
        if (!window.snap) {
            toast.error("Payment gateway not loaded")
            return
        }

        if (!snapToken) {
            toast.error("Payment token not available")
            return
        }

        setIsLoading(true)

        window.snap.pay(snapToken, {
            onSuccess: function(result: any) {
                toast.success("Payment successful!")
                // Redirect to success page or handle via webhook
                window.location.href = `/payment/${orderId}/success`
            },
            onPending: function(result: any) {
                toast.info("Payment pending. Please complete your payment.")
                console.log('Payment pending:', result)
            },
            onError: function(result: any) {
                toast.error("Payment failed. Please try again.")
                console.error('Payment error:', result)
                setIsLoading(false)
            },
            onClose: function() {
                toast.info("Payment popup closed")
                setIsLoading(false)
            }
        })
    }

    return (
        <Card className="w-full max-w-md mx-auto shadow-xl border-t-4 border-t-[#0055D4] bg-white text-gray-900 border-gray-200">
            <CardHeader className="text-center">
                <CardTitle className="text-xl text-gray-900">CuanBoss Payment</CardTitle>
                <CardDescription className="text-gray-500">Secure payment via Midtrans</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="bg-gray-50 p-4 rounded-lg space-y-2 text-sm">
                    <div className="flex justify-between">
                        <span className="text-gray-500">Order ID</span>
                        <span className="font-mono font-medium">{orderId.slice(0, 8)}...</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-gray-500">Customer</span>
                        <span className="font-medium">{customerName}</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-gray-500">Product</span>
                        <span className="font-medium truncate max-w-[150px]">{productName}</span>
                    </div>
                    <div className="flex justify-between pt-2 border-t border-gray-200">
                        <span className="font-bold text-gray-900">Total Amount</span>
                        <span className="font-bold text-blue-600">Rp {amount.toLocaleString('id-ID')}</span>
                    </div>
                </div>

                <div className="text-center text-sm text-gray-500">
                    Click below to proceed with payment
                </div>
            </CardContent>
            <CardFooter>
                <Button
                    className="w-full bg-blue-600 hover:bg-blue-700"
                    onClick={handlePayment}
                    disabled={isLoading || !snapLoaded || !snapToken}
                >
                    {isLoading ? (
                        <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    ) : null}
                    {snapLoaded ? 'Pay Now' : 'Loading Payment Gateway...'}
                </Button>
            </CardFooter>
        </Card>
    )
}
