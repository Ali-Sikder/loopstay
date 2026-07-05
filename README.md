# Loomstay — Stages 1–3

Branded digital concierge and hotel operations portal.

- **Stage 1** — secure access model + stay system (one-QR guest login, hashed
  access codes, sessions that expire at checkout, reception check-in,
  personalised portal, returning-guest welcome).
- **Stage 2** — stay management, manual checkout reset, `StayActivity`
  timeline, previous-guest report.
- **Stage 3** — guest requests + message reception (this release).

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

## Verify

```bash
npm run typecheck   # clean after prisma generate has run
npm run build
```

## Not in Stage 3 (by design)

Dining/food ordering, feedback, and analytics come later. No payments, PMS,
digital keys, native app, WhatsApp, or AI concierge.
