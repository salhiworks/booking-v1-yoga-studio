# Sāva Yoga — Studio Booking Platform

A premium yoga studio booking platform built with React, TypeScript, Vite, and Supabase.

## Stack

- **React 18 + TypeScript** with Vite
- **Tailwind CSS** for the design system
- **Supabase** for database, auth, and persistence
- **React Router** for routing
- **Lucide** for iconography
- **date-fns**, custom utilities for time/availability math

## Getting started

```bash
npm install
cp .env.example .env   # fill in your Supabase project URL and anon key
npm run dev
```

Open <http://localhost:5173>.

The admin dashboard lives at `/admin` and is gated by:

1. Supabase Auth (`signInWithPassword`) sign-in
2. A membership row in `admin_users.user_id` matching the authenticated user id

## Database expectations

The app reads/writes the following Supabase tables (existing schema is used as-is):

- `services` — yoga classes offered to the public
- `appointments` — public booking requests (insert-only from public users)
- `business_hours` — weekly open/close hours
- `blocked_dates` — closures that block all bookings on that date
- `business_settings` — studio profile and booking timing rules
- `admin_users` — links Supabase Auth users to admin access

## Notes on architecture

- All image URLs are centralized in `src/lib/images.ts` for easy replacement.
- Booking inserts use `.insert(...)` only — never `.select()` — so public users
  do not need read access to the `appointments` table.
- Admin verification is robust: it never sign-outs on transient errors,
  uses `maybeSingle()`, and always finishes loading in a `finally` block.

## Troubleshooting

### Database setup is out of date

The booking section shows "Online booking needs a database update." when this Supabase project was created with an earlier version of the setup SQL, before the booking rules (business time zone).

- The Full Setup SQL is for a new, empty project; on an existing project it stops at the first table that already exists.
- A site that isn't live yet: create a new Supabase project, run the latest Full Setup SQL from the guide, and update the two environment variables (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`).
- A live site with real bookings: don't delete anything; contact Profit Studio support at https://profitstudio.app/support for help updating the existing database.
