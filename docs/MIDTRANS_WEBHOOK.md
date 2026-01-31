# Midtrans Webhook Integration

## Setup

1. Add webhook URL in Midtrans Dashboard:
   ```
   https://cuanboss.id/api/webhook/midtrans
   ```

2. Ensure environment variables are set:
   - `MIDTRANS_SERVER_KEY` - For signature verification

## Flow

1. Customer pays via Midtrans Snap
2. Midtrans sends webhook notification
3. Server verifies signature
4. Order status updated
5. Revenue distributed to creator/operator wallets
6. Email notification sent (TODO)

## Security

- Signature verification using SHA512
- Idempotent (won't double-process orders)
- Returns 200 to prevent retries

## Testing

Use Midtrans sandbox webhook simulator or test with real transaction.
