# Deploying to Vercel (demo setup)

Architecture: static Vite frontend + one serverless function (`api/index.ts`, the Express app) + one daily Vercel Cron.

## 1. Database (Supabase, or any Postgres)
1. Create a Supabase project. Copy the **pooled** connection string (Connect → Transaction pooler, port 6543).
2. Create the tables once, from your machine: `DATABASE_URL='<string>' npm run db:migrate`
   (applies `drizzle/0000_*.sql`; default occasions are seeded automatically on first use).

## 2. Google sign-in (Firebase Google provider)
1. Firebase console → Authentication → Sign-in method → enable **Google**. (The project is the one in `firebase-applet-config.json`;
   swap that file for your own Firebase project's web config if you don't control it.)
2. Authentication → Settings → **Authorized domains** → add your Vercel domain (e.g. `your-app.vercel.app`) and any custom domain.
   A missing domain is the usual cause of "something went wrong" on Google sign-in.
3. Google Contacts import additionally needs the People API enabled and `contacts.readonly` on the OAuth consent screen.

## 3. Vercel
Import the repo (Vite preset; `vercel.json` handles the rest). Environment variables:
`DATABASE_URL`, `SESSION_SECRET` (32+ random bytes), `CRON_SECRET` (random), `ALLOWED_ORIGINS` (your Vercel URL, no trailing slash).
Optional: `FIREBASE_PROJECT_ID`, FCM / calendar keys.

Reminders run via `/api/cron/all` once a day (08:00 IST). Hobby plan = daily crons only.
Local dev is unchanged: `npm run dev`.
