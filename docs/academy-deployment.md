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

## Environment variables

Copy `.env.example` only if Supabase integration is configured. `VITE_*` values are public. Never put a Supabase service-role key or other secret in a `VITE_*` variable.
