# Digital Invitations Setup

1. Apply `supabase/migrations/20261129000000_digital_invitations.sql` only in a Supabase environment you control.
2. Configure the environment variables documented in `digital-invitations-environment.md`.
3. Run `npm run dev`.
4. Open `/invitations`.
5. Sign in before opening `/invitations/editor` or `/invitations/dashboard`.
6. Administrators open `/invitations/admin`; access is enforced by existing `has_role(..., 'admin')` rather than a browser flag.

The migration is not applied automatically. No production database commands are run by this implementation.
