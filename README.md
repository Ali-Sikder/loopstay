# Loomstay — Stages 1–4

Branded digital concierge and hotel operations portal.

- **Stage 1** — secure access model + stay system (one-QR guest login, hashed
  access codes, sessions that expire at checkout, reception check-in,
  personalised portal, returning-guest welcome).
- **Stage 2** — stay management, manual checkout reset, `StayActivity`
  timeline, previous-guest report.
- **Stage 3** — guest requests + message reception.
- **Stage 4** — staff operations dashboard (this release).

## Stage 3 — what's new

- **`GuestRequest` + `RequestMessage` models.** Types: housekeeping,
  maintenance, reception, amenities, late checkout, complaint, other.
  Priority: low / normal / urgent. Status: new / in progress / completed /
  closed.
- **Guest requests in the portal** — `/g/[hotelSlug]/requests` to raise a
  request and track status; `/g/[hotelSlug]/requests/[requestId]` is a
  two-way message thread (this is the "message reception" channel).
- **Staff inbox** — `/staff/requests`, split into Open and Resolved, filtered
  by department: reception / manager / platform admin see everything;
  housekeeping sees housekeeping + amenities; maintenance sees maintenance.
- **Staff request detail** — `/staff/requests/[requestId]`: full conversation
  (including staff-only internal notes), plus reply, internal note, and
  status/priority controls.
- **Requests in the stay report** — the stay detail page lists that stay's
  requests and links straight into each one.
- **Timeline events** — request created, staff reply, status changed, and
  request completed are all recorded on the stay's `StayActivity` timeline.
- **Server-side gating** — every request action re-checks the staff session,
  role, and (for department roles) the request type, not just the UI.

## Stage 4 — what's new

- **`/staff/dashboard`** — new role-aware landing page, shown right after
  staff sign in. Reception / Manager / Platform Admin see due-checkout count
  + list, in-house count, open-requests count by priority (urgent called
  out), oldest open request age, and how many open requests are awaiting a
  staff reply. Housekeeping / Maintenance see the same requests breakdown,
  scoped to their department — no stays section, matching their existing
  access.
- **"Awaiting staff reply"** is derived from each open request's latest
  message (guest sent the last message) — no new schema field, just a read
  of existing data.
- **Shared staff nav** — every `/staff/*` page (dashboard, stays, requests,
  check-in, and the stay/request detail pages) now shares one header with
  navigation and sign-out, instead of each page hand-rolling its own. The
  stay and request detail pages previously had no sign-out at all; they do
  now.
- **`/staff`** redirects to `/staff/dashboard`.
- No schema changes — the dashboard is a read-only view over existing
  `Stay`, `GuestRequest`, and `RequestMessage` data.

## Setup

Requires Node 18+.

```bash
npm install
cp .env.example .env
npx prisma migrate dev --name init            # first time only
npx prisma migrate dev --name stage2_activity # StayActivity + checkedOutAt
npx prisma migrate dev --name stage3_requests # GuestRequest + RequestMessage
npm run db:seed
npm run dev
```

> If you're upgrading an existing DB, you only need the migrate command for the
> stage you haven't applied yet. `prisma migrate` / `generate` download a query
> engine on first run — if you're behind a restrictive network, allow
> `binaries.prisma.sh`.

## Test the Stage 3 flow

1. **Guest raises a request** — open `/g/seaside`, sign in with room `204` and
   the seeded access code, open **Requests & messages**, and send one (or use
   the two seeded ones: extra towels, and an urgent AC issue).
2. **Staff inbox** — sign in at `/staff/login` as `reception@seaside.test` /
   `reception123`, go to **Requests**. Open the AC request: reply, add an
   internal note, and set status to In progress / Completed.
3. **Guest tracking** — back in the guest thread, the staff reply appears; the
   internal note does not.
4. **Department filtering** — sign in as `housekeeping@seaside.test` /
   `housekeeping123`: only housekeeping/amenities requests are visible.
5. **Stay report** — open the stay from `/staff/stays`; its requests are listed
   and the timeline shows the request events.

## Test the Stage 4 flow

1. **Sign in** at `/staff/login` as `reception@seaside.test` / `reception123`
   (or `manager@seaside.test` / `manager123`). You land on `/staff/dashboard`
   with a Stays section (due checkouts, in-house count) and a Requests section
   (open count, priority breakdown, oldest open age, awaiting-reply count).
2. **Cross-check the counts** — the due-checkout list should match
   `/staff/stays`; the open-request total and priority breakdown should match
   `/staff/requests`.
3. **Awaiting reply** — the seeded maintenance request's last message is a
   staff internal note, so it should *not* count as awaiting reply; the
   seeded housekeeping towel request's last message is from the guest, so it
   *should*.
4. **Department scoping** — sign in as `housekeeping@seaside.test` /
   `housekeeping123`: the dashboard shows only housekeeping/amenities
   requests, with no Stays section.
5. **Shared nav** — from the dashboard, use the header to reach Stays,
   Requests, and Check-in (role permitting), and sign out; open a stay or
   request detail page and confirm the same header (and sign-out) is there
   too.
6. **`/staff`** — visiting it directly redirects to `/staff/dashboard`.

## Verify

```bash
npm run typecheck   # clean after prisma generate has run
npm run build
```

## Not in Stage 4 (by design)

The dashboard is a live operational snapshot, not analytics — no historical
trends, charts, or reporting. Also not yet in scope: dining/food ordering,
feedback, payments, PMS, digital keys, native app, WhatsApp, or AI concierge.
