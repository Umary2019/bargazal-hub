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
6. `supabase/migrations/20261221000000_academy_admin_user_management.sql`

If the first five migrations are already installed, run only the sixth
migration in the existing project's SQL Editor before deploying the updated
Academy app. It adds admin-only functions used by the Users & Roles dashboard.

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

The admin portal's **Users & Roles** page lists accounts that already have an
Academy role and allows an administrator to change another account's role.
Accounts from the existing Bargazal system are not automatically given Academy
access. Application submissions remain student-only; an administrator should
use a separate student account to apply for courses.

In Lovable, open **More → Users → Settings → Email**. Enable email/password
sign-up, keep email confirmation enabled, and set the email OTP length to 6.
The Academy signup screen accepts an emailed code or a confirmation link.

In **More → Emails → Auth emails**, configure the **Confirm signup** template
with the Supabase OTP variable `{{ .Token }}` if you want users to enter a code.
The Academy also supports confirmation links and returns them to its
`/auth/callback` route. Add
`https://academy.bargazalandsonstechs.me/auth/callback` to the Supabase Auth
redirect URL allow list. Keep the sender domain active so confirmation emails
can be delivered.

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
