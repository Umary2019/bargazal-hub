# Bargazal Tech Academy deployment

## Local development

```bash
cd apps/academy
npm install
npm run dev
```

## Build

```bash
cd apps/academy
npm run build
npm run preview
```

## Independent Vercel project

- Create a separate Vercel project for Bargazal Tech Academy.
- Set Root Directory to `apps/academy`.
- Framework: Vite.
- Build Command: `npm run build`.
- Output Directory: `dist`.
- Do not change the existing parent application's Vercel project or domain configuration.
- Add `academy.bargazalandsonstechs.me` in the Academy project's Domains settings.
- Complete DNS configuration in the domain provider exactly as instructed by Vercel.

Deployment and DNS changes require account access and explicit authorization. No deployment or DNS changes are made automatically.

## Supabase migrations and Academy roles

Apply these migrations to the existing Bargazal Supabase project used by the
Academy app, in order, before deploying. No separate Supabase project or new
keys are required:

1. `supabase/migrations/20261219000000_academy_foundation.sql`
2. `supabase/migrations/20261220000000_academy_roles_and_payments.sql`
3. `supabase/migrations/20261220000001_academy_lesson_progress.sql`
4. `supabase/migrations/20261220000002_academy_cohorts.sql`
5. `supabase/migrations/20261220000003_academy_profile_updates.sql`

Academy roles are isolated in
`academy_user_roles`; grant the initial administrator role from the Supabase SQL
Editor after creating the account:

```sql
insert into public.academy_user_roles (user_id, role)
select id, 'admin'
from auth.users
where email = 'admin@example.com'
on conflict (user_id) do update set role = excluded.role;
```

In Supabase Authentication settings, enable email sign-ups and add
`https://academy.bargazalandsonstechs.me/**` to the allowed redirect URLs.
Keep existing redirect URLs for the main Bargazal app. The Academy sends
confirmation links back to the requested course application. Configure
production email delivery if confirmation is enabled; users must confirm before
they can sign in.

Provision instructors in the same role table, then assign each instructor to
their courses (both steps require the Academy administrator's database access):

```sql
insert into public.academy_user_roles (user_id, role)
select id, 'instructor'
from auth.users
where email = 'instructor@example.com'
on conflict (user_id) do update set role = excluded.role;

insert into public.academy_course_instructors (course_id, instructor_id)
select c.id, u.id
from public.academy_courses c
join auth.users u on u.email = 'instructor@example.com'
where c.slug = 'web-development'
on conflict do nothing;
```

## Environment variables and Paystack

Configure these variables in the Academy Vercel project, reusing the existing
Bargazal Supabase and Paystack credentials:

- `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` for the browser client.
- The standalone Academy build uses the domain root by default; the parent Hub
  build explicitly compiles it under `/academy/`.
- `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` for server-only payment
  initialization, verification, and settlement.
- `PAYSTACK_SECRET_KEY` for the Paystack server API. Use a test secret key until
  test-mode payment and webhook settlement have been validated.
- `ACADEMY_PUBLIC_URL` set to the canonical Academy origin, for example
  `https://academy.bargazalandsonstechs.me`.

For the existing Bargazal Paystack integration, keep its Paystack webhook URL
pointing to the Hub's existing `/api/public/paystack/webhook` endpoint. That
handler forwards events carrying `academy_application_id` metadata, including
the original signed body, to the Academy webhook endpoint. Invoice events
continue through the Hub's existing settlement path. This reuses the existing
Paystack secret without copying the Academy service-role key into the Hub
project; the Academy webhook uses its existing Academy Supabase environment.
The Academy project must use the same `PAYSTACK_SECRET_KEY` for its transaction
initialization, verification, and webhook signature validation. Never put a
service-role key or Paystack secret in a `VITE_*` variable or commit either
secret.
