# MentorLagbe — Client

EdTech tuition & mentorship marketplace (Assignment 9, Category 001). Students browse
approved tuition batches, apply, save favourites and review tutors. Tutors post batches
and manage applicants. Admins approve listings, manage users and view Stripe revenue.

## Tech stack

- Next.js 16 (App Router, Turbopack, Cache Components) + React 19, JavaScript/JSX
- Tailwind CSS 4, lucide-react icons, Sonner toasts
- BetterAuth (email/password + Google) with MongoDB adapter and JWT plugin
- Express API (`../server`) for all business data — no Next.js business API routes
  (the only Next route handler is BetterAuth at `/api/auth/[...all]`)

## Setup

```bash
npm install
cp .env.example .env.local   # fill values (see below)
npm run dev                  # http://localhost:3000
```

Production: `npm run build && npm start` (Vercel recommended).

## Environment variables (client)

| Variable | Purpose |
|---|---|
| `BETTER_AUTH_SECRET` | BetterAuth secret (same value as server) |
| `BETTER_AUTH_URL` | Public URL of this app, e.g. `http://localhost:3000` |
| `BETTER_AUTH_MONGODB_URI` / `MONGODB_URI` | MongoDB Atlas connection string |
| `DB_NAME` | Must be `mentorlagbe` (app fails fast otherwise) |
| `NEXT_PUBLIC_API_URL` | Express server base URL |
| `NEXT_PUBLIC_BETTER_AUTH_URL` | BetterAuth base URL for the browser client |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Stripe publishable key (checkout itself is server-created) |
| `GOOGLE_CLIENT_ID/SECRET` | Optional Google social login |

Never put Stripe secret keys or the ImgBB key in client env.

## Routes

Public: `/`, `/tuitions`, `/tuitions/[id]`, `/pricing`, `/login`, `/register`
Student: `/dashboard/student`, `.../my-applications`, `.../saved-tuitions`
Tutor: `/dashboard/tutor`, `.../post-tuition`, `.../my-tuitions`, `.../applicants`
Admin: `/dashboard/admin`, `.../users`, `.../tuitions`, `.../transactions`
Shared: `/dashboard/profile`, `/payment/success`, `/payment/cancelled`

## Plans

- Free student: 5 bookmarks · Pro Student $10/mo: unlimited
- Free tutor: 2 tuition posts · Pro Tutor $15/mo: unlimited
Limits are enforced on the Express server; Pro activates only after Stripe verification.

## Database note (BetterAuth collections)

BetterAuth's MongoDB adapter needs its internal collections (`user`, `session`,
`account`, `verification`) in the same database — removing them breaks login.
Application data lives in exactly four collections — `users`, `tuitions`,
`applications`, `payments` — in the Express server. The `users` application
collection is synced from the BetterAuth identity record on every authenticated
request; role/plan/bookmarks are trusted from `users`, never from the client.

## Admin setup

Public signup only allows Student/Tutor. After registering, promote an account:

```bash
cd ../server && node src/make-admin.js you@example.com
```

## Demo seed data

`cd ../server && node src/seed.js --confirm` creates clearly-labelled seed tutors,
12 approved tuitions and sample applications (development only). Live demo
instances should seed a tutor account, post batches, and approve them as admin.

## Deployment

1. Deploy `server` (Render/Railway/etc.), note its URL.
2. Deploy `client` (Vercel) with the env vars above; set `NEXT_PUBLIC_API_URL`
   to the server URL and `BETTER_AUTH_URL` to the Vercel URL.
3. On the server set `CLIENT_ORIGIN` to the Vercel URL.
4. Stripe webhook endpoint: `https://<server>/api/payments/webhook`
   (events: `checkout.session.completed`), or rely on `/payment/success` verification.
5. Ensure the ImgBB key on the server is a valid key from api.imgbb.com —
   uploads fail with ImgBB error 103 if the key is invalid/blocked.
