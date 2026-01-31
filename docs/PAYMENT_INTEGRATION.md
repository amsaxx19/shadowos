# Payment Integration Guide - Midtrans

## Setup Instructions

### 1. Get Midtrans Credentials

1. Login ke [Midtrans Dashboard](https://dashboard.midtrans.com)
2. Go to **Settings** → **Access Keys**
3. Copy:
   - **Server Key** (Sandbox untuk testing)
   - **Client Key** (Sandbox untuk testing)

### 2. Update Environment Variables

Tambahkan ke `.env.local`:

```bash
# Midtrans Payment (SANDBOX MODE)
MIDTRANS_SERVER_KEY=SB-Mid-server-xxxxxxxxxxxxxxxxxxxx
MIDTRANS_CLIENT_KEY=SB-Mid-client-xxxxxxxxxxxxxxxxxxxx
NEXT_PUBLIC_MIDTRANS_CLIENT_KEY=SB-Mid-client-xxxxxxxxxxxxxxxxxxxx
MIDTRANS_IS_PRODUCTION=false
NEXT_PUBLIC_MIDTRANS_IS_PRODUCTION=false
```

### 3. Payment Flow

```
1. Customer Checkout
   ↓
2. Create Order (database)
   ↓
3. Redirect to Payment Page (/payment/[orderId])
   ↓
4. Generate Midtrans Snap Token
   ↓
5. Show Midtrans Snap Popup
   ↓
6. Customer Pay (VA, E-Wallet, Credit Card, etc)
   ↓
7. Midtrans Callback/Webhook → Update Order Status
   ↓
8. Distribute Revenue to Creator & Operator Wallets
```

### 4. Testing

Use Midtrans [Sandbox Credentials](https://docs.midtrans.com/docs/testing-payment):

**Credit Card (Success):**
- Card Number: `4811 1111 1111 1114`
- Expiry: `12/25`
- CVV: `123`

**Bank Transfer (VA):**
- Pilih "Bank Transfer"
- Complete payment di simulator

### 5. Production

1. Aktifkan Production Mode di Midtrans Dashboard
2. Ganti keys ke Production keys
3. Update `.env.local`:
```bash
MIDTRANS_SERVER_KEY=Mid-server-xxxxxxxxxxxxxxxxxxxx
MIDTRANS_CLIENT_KEY=Mid-client-xxxxxxxxxxxxxxxxxxxx
NEXT_PUBLIC_MIDTRANS_CLIENT_KEY=Mid-client-xxxxxxxxxxxxxxxxxxxx
MIDTRANS_IS_PRODUCTION=true
NEXT_PUBLIC_MIDTRANS_IS_PRODUCTION=true
```

## File Structure

```
lib/midtrans.ts                    # Midtrans server-side integration
app/payment/actions-snap.ts        # Server action untuk generate snap token
components/midtrans-payment.tsx    # Client component untuk Snap popup
app/payment/[orderId]/page.tsx     # Payment page
```

## Webhook Setup (TODO)

Untuk production, setup webhook endpoint:
- URL: `https://yourdomain.com/api/webhook/midtrans`
- Handler: Update order status & distribute revenue

## Support

- [Midtrans Docs](https://docs.midtrans.com)
- [Snap Documentation](https://docs.midtrans.com/docs/snap)
