# Digital Invitations Administrator Guide

Administrators use `/invitations/admin` and must have the existing `admin` role.

Administrative actions include:

- Review invitation drafts and submitted event information
- Publish approved invitations
- Archive invitations
- Review payment status through invitation order records
- Review RSVP records
- Manage video jobs and deliverables

Browser controls are not authorization. Database policies rely on `public.has_role(auth.uid(), 'admin')`. The migration and server routes must be deployed before publication.

Publish only after customer event details are complete. Payment must be `paid` and `verified` before production processing unless an administrator explicitly approves another process.
