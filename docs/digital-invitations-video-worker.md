# Digital Invitations Video Worker

The worker is isolated under `workers/digital-invitations-video`.

Requirements:

- Node.js 22+
- FFmpeg available in `PATH`
- Supabase service-role environment variables

Run locally:

```bash
cd workers/digital-invitations-video
npm start
```

The worker polls queued `invitation_video_jobs`, marks jobs processing, validates invitation configuration, invokes FFmpeg and marks jobs completed or failed. The current FFmpeg composition is a maintainable fallback render and is not presented as a completed licensed cinematic product. Supabase Storage upload and signed-deliverable creation require an explicit storage implementation before production delivery.
