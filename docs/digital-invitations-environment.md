# Digital Invitations Environment

Existing required Supabase variables:

- `SUPABASE_URL`
- `SUPABASE_PUBLISHABLE_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `PAYSTACK_SECRET_KEY`
- `PUBLIC_APP_URL`

Never expose `SUPABASE_SERVICE_ROLE_KEY` or `PAYSTACK_SECRET_KEY` in `VITE_*` variables or React code.

Existing Vite variables `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` may be used by the browser client.

Video worker-only variables:

- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`
- `INVITATION_VIDEO_POLL_INTERVAL_MS` (optional, default `10000`)

The worker uses service-role access only on a server. It must not run in a browser or ordinary frontend serverless handler.
