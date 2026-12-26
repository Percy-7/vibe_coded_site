# Deploying to Vercel

Architecture: static Vite frontend + one serverless function (`api/index.ts`, the Express app) + Vercel Cron.

1. Import the repo in Vercel (framework preset: Vite; `vercel.json` sets everything else).
2. Set env vars (see `.env.example`): `SQL_HOST`, `SQL_PORT`, `SQL_DB_NAME`, `SQL_USER`, `SQL_PASSWORD`,
   `SQL_SSL` (`true` or `no-verify`), `SESSION_SECRET`, `ALLOWED_ORIGINS` (your Vercel URL), `CRON_SECRET`,
   plus the Firebase / FCM / calendar keys you use. Use a **pooled** DB host (e.g. Supabase pooler, port 6543).
3. Run migrations once from your machine: `drizzle-kit` using `src/db/drizzle.config.ts` (SQL_ADMIN_* vars).
4. Reminders: `vercel.json` runs `/api/cron/all` daily at 08:00 IST (02:30 UTC). Hobby plan allows daily crons only;
   Pro allows finer schedules (e.g. add a `*/15` entry for `/api/cron/navpal-push-retry`).

Local dev is unchanged: `npm run dev` (runs `server.ts`, including the pg-boss scheduler).
