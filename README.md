# Vibe Coding Platform

A moderated platform for student-built HTML/CSS/JS apps.

## What is included

- Student studio with Monaco editors for HTML, CSS, and JS
- File upload support for the three source files
- Autosaved drafts and reviewable version history
- Teacher moderation flow with approve/reject actions
- Public gallery and per-work detail pages
- Likes, comments, reports, analytics, and view tracking
- DeepSeek-based categorization and critique-only advice
- Separate preview runtime route for approved versions
- Pasteable Supabase SQL setup in [supabase/schema.sql](/Users/alpac/Desktop/Vibe%20Coding%20Project/supabase/schema.sql)

## Required environment variables

Copy `.env.example` to `.env.local` and fill in values.

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
DEEPSEEK_API_KEY=
DEEPSEEK_MODEL=deepseek-chat
DEEPSEEK_BASE_URL=https://api.deepseek.com/v1
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_PREVIEW_SITE_URL=http://localhost:3000
CRON_SECRET=
FIRST_ADMIN_EMAIL=alpacazero000@gmail.com
```

## Supabase setup

1. Create the Supabase project.
2. Open the SQL Editor.
3. Paste the contents of `supabase/schema.sql`.
4. Run the script.
5. Create your first user account in the app.
6. Re-run the final line in the SQL script if the admin promotion needs to be applied after signup.

## Local development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Deployment notes

- Main site and preview runtime are designed to use different origins in production.
- `NEXT_PUBLIC_PREVIEW_SITE_URL` should point to the preview origin that serves `/preview/[versionId]`.
- `CRON_SECRET` protects `/api/cron/prune-versions`.
- Rotate the DeepSeek key after deployment because it was shared during planning.

## GitHub push

The repo is prepared to push to [Vibe-Coding-Platform](https://github.com/UaenaBlink-12306/Vibe-Coding-Platform).
