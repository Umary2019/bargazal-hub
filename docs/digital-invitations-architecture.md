# Bargazal Digital Invitations Architecture

## Repository audit

- Framework: TanStack Start 1.168 / TanStack Router 1.170
- UI: React 19, TypeScript 5.8, Tailwind CSS 4
- Authentication and database: existing Supabase browser client
- Server-side database access: existing `supabaseAdmin` service-role proxy
- Existing payment system: Paystack server routes, HMAC webhook verification and secure RPC settlement
- Package: no new root dependency was required

The existing application, routes, authentication provider, Supabase client and Paystack invoice implementation remain unchanged.

## Feature boundaries

The new module is isolated under `src/features/invitations`. It adds:

- `/invitations` public product page
- `/invitations/editor` authenticated personalisation editor
- `/invitations/dashboard` authenticated customer dashboard
- `/invitations/admin` administrator interface
- `/i/$slug` public published invitation route

## Data model

New additive migration: `supabase/migrations/20261129000000_digital_invitations.sql`.

The migration adds namespaced tables for templates, orders, events/invitations, RSVPs, video jobs and deliverables. All customer and administrative access is intended to use Row Level Security plus server-side authentication for privileged operations.

## Rendering

Templates are configuration-driven React compositions. Each theme supplies colours, typography and decorative presentation; event data comes from the invitation record.

## Payments

Invitation order payment routes initialise and verify Paystack independently from the existing invoice payment routes. Paystack callbacks are never trusted as proof of payment. Verification and webhook handlers verify the NGN amount and update the order idempotently.

## Video generation

Video rendering is a separate worker package under `workers/digital-invitations-video`. The browser never receives service-role credentials or invokes FFmpeg directly.
