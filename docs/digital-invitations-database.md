# Digital Invitations Database

New additive tables:

- `invitation_templates`
- `invitation_orders`
- `invitation_invitations`
- `invitation_rsvps`
- `invitation_video_jobs`
- `invitation_deliverables`

Security:

- Owners can only manage their own invitations and read their own deliverables/video jobs.
- Admin operations require `public.has_role(auth.uid(), 'admin')`.
- RSVP insertion is handled by a server route that verifies the invitation is published.
- The public RPC `get_public_invitation` returns only published invitation data and does not expose owner or payment details.
- Private storage buckets are used for photos, videos and deliverables.

Apply the migration manually after review. The migration contains no destructive table or column changes.
