# ShadiVyaha — Wedding RSVPs, Room Allotment & Guest Travel

Next.js front end for the ShadiVyaha FastAPI backend (`../../backend`). Planners
manage guests, hotel rooms and pickups; guests sign in with a WhatsApp code to
RSVP, add their travel and see their room.

## Tech stack

- Next.js 16 (App Router) + React 19 + TypeScript, Tailwind CSS 4, Lucide icons
- All data and all sign-in live in the FastAPI backend (PostgreSQL). This app
  holds no passwords and no database of its own.

## Run locally

The site needs the backend running — without it nobody can sign in. The
simplest way is the script at the repository root, which starts both:

```bash
./start-local.sh            # backend on :8000, website on :3000
```

Or start them separately:

```bash
# 1. Backend (from ../../backend): Postgres running, then
uvicorn app.main:app --port 8000

# 2. This app
cp .env.example .env.local   # set BACKEND_URL and the NEXT_PUBLIC_* details
npm install
npm run dev                  # http://localhost:3000
```

There are no built-in demo accounts. Create staff with the backend seed script
(`SEED_STAFF_PASSWORD=... python -m scripts.seed`, development only); guests
sign in with the wedding code and the WhatsApp number on the guest list.

## Main flows

| Flow | Where |
|---|---|
| Room allotment: country → state → city → premises type → premises → number of rooms and where (building, floor, numbers) → allot guests | `/dashboard/hospitality` → **Room Allotment** |
| RSVP per ceremony, headcount, dietary needs | Guest: `/dashboard/my-rsvp` · Staff: `/dashboard/guests` |
| Arrival travel and pickup board | Guest: `/dashboard/my-travel` · Staff: `/dashboard/travel` |

Guest invitation link: `https://<your-domain>/signin?event=<WEDDING-CODE>`

## Security model

- Sign-in is checked by the backend (bcrypt passwords, signed JWTs, per-IP rate
  limit, WhatsApp OTP for guests).
- The JWT is stored in an **httpOnly, SameSite=Lax** cookie (`sv_session`);
  browser JavaScript never sees it. Browser calls go through
  `src/app/api/v1/[...path]/route.ts`, which adds the token server-side.
- Every state-changing request must come from this site's own pages (Origin
  check) — CSRF protection for the cookie.
- No shared service account: each request reaches the backend as the signed-in
  user, and the backend enforces role and wedding scope.
- Security headers (CSP, HSTS in production, frame-ancestors none) are set in
  `next.config.ts`; browser source maps are not published.

## Deploying

This app needs a Node.js server (API routes, server-side auth) — it is **not** a
static export. Any Node host works (Vercel, Render, Railway, a VM with
`npm run build && npm start`). Set every variable in `.env.example`, with
`BACKEND_URL` and `NEXT_PUBLIC_SITE_URL` on https. On the backend set
`CORS_ORIGINS` to this site's origin and `FORWARDED_ALLOW_IPS` to this server's
address so the login rate limit sees real visitor IPs.

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Development server on port 3000 |
| `npm run build` | Production build |
| `npm start` | Serve the production build |
| `npm run lint` | ESLint |

## Known limits

- Tasks, minutes, showflow and broadcasts modules still use in-memory sample
  data (`src/lib/mockDb.ts`) and do not persist across restarts.
- Online ID-document upload is disabled until encrypted storage is set up; the
  backend answers 503 and the page says so.
