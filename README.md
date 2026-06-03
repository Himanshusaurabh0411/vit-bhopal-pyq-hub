# Vibe MVP

Vibe is now a production-ready social discovery MVP built around real Supabase/PostgreSQL data, Supabase Auth, Cloudinary uploads, and Supabase realtime chat.

## Stack

- `apps/web`: Next.js 15, React 19, Tailwind CSS, Framer Motion, Supabase Auth/SSR, Cloudinary upload routes.
- `supabase/migrations/001_vibe_mvp.sql`: production schema, RLS policies, triggers, analytics view, and realtime publications.
- `apps/web/app/api/*`: authenticated Next route handlers for onboarding, profile, discovery, swipes, matches, chat, reports, blocks, privacy, admin analytics, feed, communities, events, and rewards.
- `apps/api` and `packages/shared`: legacy/demo service packages still compile, but the MVP web app now uses Supabase directly.

## Local Setup

```bash
npm install
cp .env.example .env
```

Fill these values:

```bash
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=
```

Apply the database migration in Supabase SQL editor or with Supabase CLI:

```bash
supabase db push
```

Then run:

```bash
npm run dev:web
```

## Supabase Configuration

In Supabase Auth:

- Add redirect URL: `http://localhost:3000/auth/callback`
- Add production redirect URL after deployment: `https://your-domain.vercel.app/auth/callback`
- Enable Google provider in the Supabase dashboard if you want Google login.

To make an admin:

```sql
update public.profiles
set is_admin = true
where id = '<your-auth-user-id>';
```

## MVP Features

- Real email/password, Google OAuth, OTP, password reset through Supabase Auth.
- User onboarding writes profile, traits, goals, interests, preferences, and privacy rows.
- Cloudinary profile photo upload persists to `profile_photos`.
- Discovery is database-driven and excludes swiped, blocked, and incognito users.
- Like/pass/superlike writes `swipes`; mutual likes create `matches`.
- Realtime chat uses Supabase realtime on `chat_messages`, with image/audio sharing and persisted reactions.
- Report/block system writes `reports` and `blocks`; blocks close active matches.
- Admin dashboard reads real analytics, reports, and users from Supabase.
- Feed, communities, events, RSVPs, and rewards are database-backed.

## Verify

```bash
npm run build
```

## Deploy

Set the same Supabase and Cloudinary env vars in Vercel, then deploy normally:

```bash
npx vercel deploy --prod
```
