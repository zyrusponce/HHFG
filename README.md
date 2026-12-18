# Hiyas ng Hagonoy Folkloric Group (HHFG)

Community and cultural showcase for Hiyas ng Hagonoy Folkloric Group, a Philippine folk dance troupe from Hagonoy, Bulacan, founded in 1998. The site presents the troupe's activities, members, gallery, and public schedule. It also includes a QR-accessible dance invitation form and a protected officer dashboard for reviewing requests and schedule conflicts.

## Features

- **Public showcase** — home page, about and milestones, troupe members, activities blog, gallery, and upcoming events.
- **Dance invitation form** (`/invite`) — collects the organizer's details, event date and time, dance type, and dancer pairs. The organizer uploads a formal invitation letter (PDF, DOCX, JPG, or PNG, up to 10 MB). The form has no budget or fee field.
- **Schedule conflict detection** — flags a request when it overlaps another live booking, or when the gap is shorter than the 60-minute travel and costume buffer.
- **Officer dashboard** (`/admin`) — calendar in month, week, and agenda views; pending queue; approve, decline, or override a conflict; signed links to invitation letters; QR code for the booking form.
- **Supabase backend** — PostgreSQL schema with Row Level Security, Supabase Auth for officers, private storage for invitation letters, and public storage for gallery media.

## Tech stack

| Layer | Tools |
| --- | --- |
| Frontend | Vite 5, React 18, TypeScript 5, React Router 6, Tailwind CSS 3, qrcode.react |
| Backend | Supabase (PostgreSQL, Auth, Storage, RLS), Zod, TypeScript API route handlers |

## Project structure

```text
supabase/
├── migrations/
│   └── 001_init.sql          # Enums, tables, view, triggers, RLS, storage buckets
└── seed.sql                  # Sample posts, members, and bookings
src/
├── app/api/                  # API route handlers
│   ├── invitations/route.ts
│   └── admin/invitations/
│       ├── route.ts
│       └── [id]/
│           ├── decision/route.ts
│           └── letter/route.ts
├── components/               # Shared UI and admin components
├── data/mockData.ts          # Local demo content
├── lib/
│   ├── api/http.ts
│   ├── database.types.ts
│   └── supabase/
│       ├── client.ts         # Browser client
│       ├── server.ts         # Server client and admin auth check
│       └── admin.ts          # Service-role client (server only)
├── pages/                    # Route pages
├── schemas/invitation.schema.ts
├── services/conflict.service.ts
├── store/                    # Local demo invitation store
└── utils/
```

## Getting started

Requirements: Node.js 20 or later and npm.

```bash
npm install
cp .env.example .env
npm run dev
```

The dev server runs at `http://127.0.0.1:5173`.

### Environment variables

| Variable | Used by | Notes |
| --- | --- | --- |
| `VITE_SUPABASE_URL` | Browser and server | Project URL from Supabase, for example `https://<project-ref>.supabase.co` |
| `VITE_SUPABASE_ANON_KEY` | Browser and server | Anon public key; access is limited by RLS |
| `SUPABASE_SERVICE_ROLE_KEY` | Server only | Bypasses RLS. Never expose it in browser code or commit it |

### Set up Supabase

1. Create a project in the Supabase dashboard.
2. Run `supabase/migrations/001_init.sql` in the SQL editor, or apply it with the Supabase CLI.
3. Optional: run `supabase/seed.sql` to add sample posts, members, and overlapping bookings.
4. In Supabase Auth, turn off public sign-ups and create the officer accounts from the dashboard. Any authenticated account is treated as an officer.
5. Copy the project URL and anon key into `.env`, and keep the service-role key on the server only.

The migration creates two storage buckets:

- `invitation-letters` — private. The public can upload; only authenticated officers can read or delete.
- `gallery-media` — public read; only authenticated officers can write.

## API

Admin routes require `Authorization: Bearer <Supabase access token>`.

| Method | Path | Auth | Purpose |
| --- | --- | --- | --- |
| `POST` | `/api/invitations` | Public | Validate multipart form data, upload the letter, check conflicts, and save as `PENDING` |
| `GET` | `/api/admin/invitations` | Officer | List all invitations with live conflicts and pair totals |
| `PATCH` | `/api/admin/invitations/:id/decision` | Officer | Body `{ action: "APPROVE" \| "DECLINE" \| "OVERRIDE_CONFLICT", adminNote?: string }` |
| `GET` | `/api/admin/invitations/:id/letter` | Officer | Return a one-hour signed URL for the invitation letter |

Decision rules:

- `APPROVE` returns `409 Conflict` when the request conflicts with another live booking. Pass `OVERRIDE_CONFLICT` to approve it.
- `OVERRIDE_CONFLICT` approves the request, sets `conflict_overridden`, and saves the note.
- `DECLINE` marks the request declined and recalculates conflicts on the remaining pending requests for that date.

Public reads can also call Supabase directly, with RLS enforced:

```ts
const supabase = createSupabaseBrowserClient();

const { data: events } = await supabase.from('public_upcoming_events').select('*');
const { data: posts } = await supabase.from('blog_activity_posts').select('*');
const { data: members } = await supabase.from('troupe_members').select('*');
```

## Scripts

| Command | Action |
| --- | --- |
| `npm run dev` | Start the Vite dev server |
| `npm run build` | Type-check and build for production |
| `npm run preview` | Preview the production build |
| `npm run typecheck` | Run the TypeScript compiler without emitting files |

## Notes

- The frontend reads live data from Supabase: activities and members from their tables, approved performances from `public_upcoming_events`, and invitations from the officer dashboard.
- The invitation form uploads letters to the private `invitation-letters` bucket and inserts a clean `PENDING` row. Anonymous visitors cannot read the invitation list. The form previews conflicts only against approved public events; officers see conflicts against every live booking.
- The officer dashboard signs in with Supabase Auth, saves decisions and notes directly through RLS, and creates one-hour signed links for uploaded letters. Seeded sample records have no letter file, so their download link shows as unavailable.
- The API routes in `src/app/api` are Web-standard `Request`/`Response` handlers shaped for a Next.js App Router host. Vite does not serve `/api/*`; the browser client covers the same operations through RLS. Deploy the routes on a Next.js host or move them to Supabase Edge Functions if you prefer server-side handling.
- The migration and seed for this project were applied to the hosted Supabase project on 2026-12-18.
