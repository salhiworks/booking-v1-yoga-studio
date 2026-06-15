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
