# Loomstay — Stages 1–15

Branded digital concierge and hotel operations portal.

- **Stage 1** — secure access model + stay system (one-QR guest login, hashed
  access codes, sessions that expire at checkout, reception check-in,
  personalised portal, returning-guest welcome).
- **Stage 2** — stay management, manual checkout reset, `StayActivity`
  timeline, previous-guest report.
- **Stage 3** — guest requests + message reception.
- **Stage 4** — staff operations dashboard + shared staff navigation.
- **Stage 5** — hotel content and branding admin.
- **Stage 6** — guest feedback and service recovery.
- **Stage 7** — guest service directory / digital hotel guide.
- **Stage 8** — staff task assignment and service workflow.
- **Stage 9** — real branding, theme, and image upload.
- **Stage 10** — platform CRM and multi-hotel admin.
- **Stage 11** — subscriptions, billing, invoices, plan limits, feature
  access, and hotel support tickets.
- **Stage 12** — guest ordering: room service, minibar, and amenities.
- **Stage 13** — professional UI and design system.
- **Stage 14** — sellable-MVP cleanup + **separation of the Loomstay
  back office from hotel staff logins** (this release).
- **Stage 15** — production foundation: Next.js 16 security upgrade, Neon
  PostgreSQL baseline, Vercel Blob uploads, persistent login throttling,
  health monitoring, security headers, CI, and container/deployment setup.

## Production status

The application now has a verified production foundation, but it should not be
sold as a self-service SaaS until the launch controls in
[`docs/production-deployment.md`](docs/production-deployment.md) are completed.
In particular, Stripe subscription collection, password recovery, platform
admin MFA, legal policies, and a tested production backup remain launch work.

## Two separate logins: hotel staff vs Loomstay back office

Loomstay now has two completely separate portals. This separation was added
so Loomstay's internal CRM/back-office is not mixed with hotel staff
accounts.

**1. Hotel Staff Portal — `/staff/login`**

Used by hotel users only: Manager, Reception, Housekeeping, Maintenance,
Restaurant, and Content Admin. Hotel staff can only access their own hotel,
and hotel staff **cannot** access the Loomstay admin/back-office CRM — there
is no platform link anywhere in the hotel UI, and a hotel staff session is
rejected by every back-office page and API.

**2. Loomstay Back Office / Admin Portal — `/platform/login`**

Used only by Loomstay's internal team (backend/admin users). Routes:
`/platform` (dashboard), `/platform/hotels`, `/platform/tickets`,
`/platform/billing`, `/platform/invoices`, `/platform/billing-queries`.
Back-office users live in a separate `PlatformUser` table, sign in through a
separate login API (`/api/platform/login`), and get a separate platform
session cookie. Admin users do not belong to any hotel.

**What changed from earlier stages:**

- The old `/staff/platform` area has been **removed** (it now 404s).
- The Platform/Admin CRM is no longer part of hotel staff login.
- The platform CRM is invisible to hotels: hotel managers cannot see any
  platform admin links, and there is no `PLATFORM_ADMIN` hotel role anymore.
- Platform users cannot access the hotel staff dashboard unless they also
  have a separate hotel staff account.

## Stage 3 — what's new

- **`GuestRequest` + `RequestMessage` models.** Types: housekeeping,
  maintenance, reception, amenities, late checkout, complaint, other.
  Priority: low / normal / urgent. Status: new / in progress / completed /
  closed.
- **Guest requests in the portal** — `/g/[hotelSlug]/requests` to raise a
  request and track status; `/g/[hotelSlug]/requests/[requestId]` is a
  two-way message thread (this is the "message reception" channel).
- **Staff inbox** — `/staff/requests`, split into Open and Resolved, filtered
  by department: reception / manager see everything;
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
  staff sign in. Reception / Manager see due-checkout count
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

## Stage 5 — what's new

- **`/staff/content`** — staff-managed hotel branding and guest-facing info,
  reusing the `Hotel` fields already in the schema (name, brand color, logo
  URL, cover image URL, Wi-Fi/parking/breakfast/checkout/emergency info). No
  schema change.
- **Role split**: Manager and Content Admin can edit;
  Reception can view but not edit; Housekeeping and Maintenance have no
  access at all (no Content link in their nav).
- **New role: `CONTENT_ADMIN`** — a staff role scoped to hotel content only,
  with no access to requests, feedback, or stays.
- **Guest portal** now renders the hotel's logo and cover image (when set) in
  the portal header, in addition to the existing Wi-Fi/parking/etc. info
  list from Stage 1.

## Stage 6 — what's new

- **`GuestFeedback` + `FeedbackMessage` models** (migration
  `stage6_feedback`). Rating 1–5, category (general / cleanliness /
  maintenance / noise / staff / room / other), status (new / acknowledged /
  resolved / closed).
- **Guest feedback** — `/g/[hotelSlug]/feedback` to submit a rating + category
  + message and see past submissions; `/g/[hotelSlug]/feedback/[feedbackId]`
  shows the thread, including staff public replies — internal notes are
  filtered out server-side, never sent to the guest.
- **Staff feedback inbox** — `/staff/feedback` (Needs attention / Resolved),
  `/staff/feedback/[feedbackId]` for the full thread, reply, internal note,
  and status controls. Manager and Reception only — Content
  Admin, Housekeeping, and Maintenance have no access.
- **Feedback on the stay report and timeline** — the stay detail page lists
  that stay's feedback and records feedback submitted / staff replied /
  status changed as timeline events.
- **Dashboard tile** — "Needs attention" feedback count (status new or
  acknowledged), shown only to Manager and Reception.

## Stage 7 — what's new

- **`GuideItem` model** (migration `stage7_guest_guide`) — staff-authored
  guide entries with a title, body, category (hotel info / facilities /
  policies / transport / local area / FAQ / emergency / other), and a
  published flag.
- **`/staff/guide`** — create, edit, and publish/unpublish guide items.
  Reuses the Stage 5 content permissions: Manager and Content Admin can
  edit; Reception can view only; Housekeeping and
  Maintenance have no access.
- **`/g/[hotelSlug]/guide`** — guest-facing hotel guide, grouped by category,
  showing only published items. Linked from the portal alongside Requests
  and Feedback.

## Stage 8 — what's new

- **Assignment fields on `GuestRequest` and `GuestFeedback`** (migration
  `stage8_staff_tasks`): `assignedToStaffId` (nullable FK to `StaffUser`),
  `assignedDepartment` (String — housekeeping / maintenance / reception /
  management / other), `dueAt` (nullable `DateTime`). All additive/nullable,
  so every existing Stage 3–6 request and feedback row keeps working
  unassigned.
- **Assignment controls** on the staff request and feedback detail pages —
  Manager and Reception can assign or reassign to a staff
  member and/or department, and set a due date/time. Housekeeping and
  Maintenance see their assignment read-only; they still act on requests in
  their own department exactly as before (unchanged from Stage 3).
- **`/staff/tasks`** ("My tasks") — a staff member's own assigned requests and
  feedback, open items only, with overdue/due-soon badges.
- **Overdue / due soon** — derived, not stored: overdue if `dueAt` has passed
  and the item isn't resolved/completed; due soon if `dueAt` is within the
  next 3 hours. Shown as badges on request/feedback detail pages, the
  request and feedback list pages, and `/staff/tasks`.
- **Dashboard tiles** — "My tasks" (assigned to me / overdue / due soon) for
  any role that can see requests or feedback; a hotel-wide "overdue" tile for
  Manager and Reception only.
- **Assignment activity** — `REQUEST_ASSIGNED` / `FEEDBACK_ASSIGNED` events
  recorded on the stay's `StayActivity` timeline.
- Guest-facing pages never expose assignment or department details.

## Stage 9 — what's new

- **`Hotel.secondaryColor`** (nullable) and the new **`HotelGalleryImage`**
  model (migration `stage9_branding_uploads`) — an optional secondary brand
  colour and an ordered list of gallery images per hotel. Additive/nullable,
  so every existing Stage 1–8 hotel row keeps working unchanged.
- **Real file uploads** — `/staff/content` can now upload an actual logo,
  cover/banner image, and gallery images instead of only typing a URL. Files
  are saved locally to `public/uploads/<hotelId>/<uuid>.<ext>` (served by
  Next.js at `/uploads/...`) — a local-disk MVP store, not cloud storage.
  `logoUrl` and `coverImageUrl` are unchanged fields, so hotels that already
  had an external URL in them keep rendering exactly as before; uploading a
  file just writes a new local path into the same field.
- **Upload validation** — 5 MB max, and the file's real bytes are checked
  against PNG/JPEG/GIF/WEBP signatures (not just the browser-supplied
  Content-Type), via `src/lib/uploads.ts`.
- **Brand colour pickers** — native colour swatches for `brandColor` and the
  new optional `secondaryColor`, next to their existing hex text inputs.
- **Gallery manager** on `/staff/content` — upload and remove gallery images.
- **Preview link** — `/staff/content` now links out to the live guest portal
  (`/g/<slug>`) so staff can see branding changes immediately.
- **Guest portal** renders the secondary colour (as `--brand-secondary-color`)
  and, when present, a horizontally-scrolling gallery strip — in addition to
  the logo/cover it already rendered from Stage 5.
- **Same role split as Stage 5** — Manager and Content Admin
  can upload/edit; Reception can view (including uploaded images) but not
  edit; Housekeeping and Maintenance have no Content access at all. No new
  role logic — the upload routes reuse `canEditContent`.

## Stage 10 — what's new

- **`/platform`** — the internal CRM (since Stage 14 a fully separate
  back-office portal — see "Two separate logins" above):
  a dashboard, a hotel list/detail with real business fields (status,
  account health, hotel type, address, website, main contact, lead source,
  sales status, contract signed, last-contacted/next-follow-up/go-live
  dates, churn reason, internal notes — migration `stage10_platform_crm`,
  all nullable so Seaside's existing row is untouched), per-hotel room and
  staff management, and per-hotel CRM notes/follow-ups (`HotelCrmNote`).
- **Back-office users can create hotels** (`/platform/hotels/new`,
  previously only possible via `prisma/seed.ts`), **create rooms/staff for
  any hotel**, and **activate/deactivate a staff login or reset its
  password** (`StaffUser.active`, defaults `true` — a deactivated staff
  member is signed out on their next request via `getStaffSession`).
- **Second demo hotel** — Harbor View Inn (`/g/harborview`), proving
  multi-hotel isolation is real: separate rooms, staff, and an active stay,
  with its guest guide feature flag deliberately turned off as a live demo
  of Stage 11's feature-flag enforcement.
- **Isolation is unchanged for hotel staff** — every existing Stage 1–9
  page/route still scopes by `session.hotelId` only; `/platform/**`
  routes are the only ones that take a `hotelId` from the URL, and they're
  gated by the separate back-office (`PlatformUser`) session — a hotel
  staff session is never accepted there.

## Stage 11 — what's new

- **`HotelSubscription`, `Invoice`, `BillingQuery`, `SupportTicket` +
  `SupportTicketMessage`** (migration `stage11_billing_support`) — all new
  tables, no existing column touched.
- **Room and staff limits** — set per hotel on its subscription
  (`roomLimit`/`staffLimit`, nullable = unlimited; `0` is a real hard cap,
  not unlimited — see `src/lib/limits.ts`). Enforced when a back-office user
  creates a room or staff user; blocked with a clear error and unblocked by
  raising the limit on the hotel's subscription form. Current/limit/
  remaining is shown on the hotel detail page and the rooms/staff pages.
- **Feature flags** (`Hotel.feature*Enabled`, default **on**) — guest
  requests, feedback, guide, branding, staff tasks, support tickets.
  Toggleable on the hotel CRM detail page. *Lightly enforced*: when a flag
  is off, the guest portal hides that tile and the guest page itself (and
  its POST route) shows/returns "not available" instead of the feature —
  see Harbor View Inn's disabled guide flag in the seed data.
- **Onboarding checklist** (8 booleans on `Hotel`) — shown and editable on
  the hotel CRM detail page.
- **Manual invoices** (`/platform/invoices`) and **billing queries**
  (`/platform/billing-queries`) — create, edit, change status/
  priority, mark invoices paid/overdue/cancelled. No PDF generation, no
  real payment processing. `/platform/billing` rolls both up plus
  active MRR.
- **Support tickets, hotel side** — `/staff/support` (any signed-in staff
  role, gated only by `featureSupportTicketsEnabled` — not role) to submit
  and reply; internal platform notes are filtered out before the hotel ever
  sees them, exactly like `GuestRequest`/`GuestFeedback` internal notes.
- **Support tickets, platform side** — `/platform/tickets` (filter by
  hotel/status/category/priority) and its detail page: reply, add an
  internal note, change status/priority, assign to a back-office user.
- **Not built this stage** (explicitly deferred): a platform action audit
  log, real Stripe/card payments, PDF invoices, and a room-service feature
  flag — all called out as optional/out-of-scope for this pass.

## Stage 12 — what's new

- **`MenuItem`, `GuestOrder`, `GuestOrderLine`, `GuestOrderMessage`**
  (migration `stage12_guest_ordering`) — guests order room service,
  minibar, drinks, snacks, and amenity items from a per-hotel menu.
  `GuestOrderLine` snapshots item name/price/department at order time (not
  a live join to `MenuItem`), so a later price change or item deletion
  never rewrites a past order's history.
- **`featureGuestOrderingEnabled`** (default **on**, same convention as
  every other Stage 11 flag) — replaces the "Coming soon: In-room dining"
  placeholder that's been on the guest portal since Stage 1 with a real
  ordering tile, enforced the same three ways as every other flag: hidden
  portal tile, blocked direct guest page, 403'd guest POST route.
- **Guest ordering** — `/g/[hotelSlug]/orders`: browse available items,
  build a cart with quantities, add special instructions, choose a payment
  method (**no real payment processing** — charge to room / pay at
  reception / cash-card manual / complimentary), submit, and track status.
  Order detail (`/g/[hotelSlug]/orders/[orderId]`) shows staff public
  replies; internal notes are filtered out server-side, same as
  `GuestRequest`/`GuestFeedback`/`SupportTicket`.
- **Staff menu management** — `/staff/menu` (+ `/items/new`,
  `/items/[itemId]`), reusing Stage 5's `canViewContent`/`canEditContent`
  permissions verbatim (menu items are "content" the same way branding is).
  Items have name, category, description, price, currency,
  available/complimentary flags, department owner, sort order, and an
  optional image — uploaded via the same `saveUploadedImage` helper Stage 9
  built, unchanged.
- **Staff order inbox** — `/staff/orders` (+ `/[orderId]`), department-
  routed by the new `ORDER_ROLES`/`visibleOrderDepartments`/
  `canActOnOrder` in `staff-session.ts` (mirrors Stage 3's
  `visibleRequestTypes`/`canActOnRequest`): Manager/Reception see every
  order; Restaurant/Housekeeping/Maintenance only see
  orders containing at least one line item owned by their department — a
  mixed-department order (e.g. a sandwich + a toothbrush kit) is visible to
  both. Content Admin has no order access. Reply, internal note, and
  status controls mirror `StaffRequestPanel` exactly.
- **New `RESTAURANT` staff role** — a plain string value like every other
  role, no schema change; seeded as `restaurant@seaside.test`.
- **Dashboard, stay report, timeline** — an "Open orders" tile (role + flag
  gated), an Orders section on the stay detail report, and four new
  `StayActivity` types: `ORDER_CREATED`, `ORDER_STATUS`, `ORDER_REPLY`,
  `ORDER_COMPLETED`.
- **Platform CRM** — hotel detail/usage gains "Open orders" and "Menu
  items" counts and the new flag in the feature checklist. No order-
  processing UI was added under `/platform/**` — orders are only
  ever reachable through `/staff/orders`, scoped by the signed-in staff
  member's own hotel, same as every other Stage 1–9 staff page.

## Stage 13 — what's new

Pure UI/UX and design-system polish — **no new business features, no
schema change, no changed permissions, no changed API behavior.** Every
`fetch()` call, role check, and `session.hotelId` scope from Stages 1–12 is
untouched; only markup/styling changed.

- **Shared component library** (`src/components/ui/`) — `Button`, `Badge`,
  `Card`, `StatCard`, `PageHeader`, `EmptyState`, `Alert`, `FormField`,
  `Table`, `Tabs`, `Icon` (hand-written inline SVGs, no new dependency),
  `BreadcrumbBack`. Every hand-typed `rounded-lg bg-brand px-4 py-2.5...`
  button, `rounded-full border px-2 py-0.5...` badge, and
  `rounded-xl border border-slate-200 bg-white p-5` card across the app now
  goes through one of these instead of being copy-pasted per file. The
  existing `*_BADGE`/`*_LABEL` maps in `src/lib/*.ts` are unchanged — they
  still decide *which* tone/label to use; `Badge` only renders it.
- **Staff app shell** — `AppShell` + `Sidebar` + `TopBar` replace the old
  single-row `StaffNav` (deleted). Sidebar is grouped (Operations, Guest
  Experience, Branding & info, Commerce, Support — the back-office CRM is a
  separate portal, not a sidebar group), highlights the active page via
  `usePathname()`, and
  collapses to a slide-over behind a hamburger button on mobile. All
  existing `can*`/`show*` role gates from `staff-session.ts` are read, not
  changed — pure/permission functions were extracted into
  `src/lib/permissions.ts` so client components (like `Sidebar`) can import
  them without pulling in `next/headers` from the same file.
- **Dashboard, Platform CRM, and every staff module page**
  (`stays`, `requests`, `feedback`, `tasks`, `content`, `guide`, `menu`,
  `orders`, `support`, `checkin`) — consistent `PageHeader`/`Card`/`Table`/
  `Badge`/`EmptyState`/`FormField`/`Button` treatment, one shared max-width
  from `AppShell` instead of a different `max-w-*` hand-picked per page.
  The Platform CRM hotel-detail page gained tabs (Overview / Subscription /
  Limits / Notes / Usage) — the underlying `HotelCrmForm` still submits one
  full payload to the same `/api/platform/hotels/[hotelId]` route as
  before; splitting it into independently-submitting tabs would have
  required a partial-update API change, which was out of scope.
- **Guest portal** (`/g/[hotelSlug]/**`) — lighter-touch pass: same
  `FormField`/`Button`/`Alert`/`Badge`/`EmptyState` components, tightened
  mobile padding, brand-color CSS variable usage (`--brand-color`,
  `bg-brand`, etc.) left exactly as-is since it's hotel-specific branding,
  not app chrome. Guest pages still don't use the staff `AppShell`/
  `Sidebar` — they're a separate, unauthenticated-by-staff-login surface.
- **No migration** — confirmed nothing in this stage needed a new column,
  table, or enum value; it's markup/component-structure only.

## Setup

Requires Node 18+.

```bash
npm install
cp .env.example .env
npx prisma migrate dev --name init                    # first time only
npx prisma migrate dev --name stage2_activity         # StayActivity + checkedOutAt
npx prisma migrate dev --name stage3_requests         # GuestRequest + RequestMessage
npx prisma migrate dev --name stage6_feedback         # GuestFeedback + FeedbackMessage
npx prisma migrate dev --name stage7_guest_guide      # GuideItem
npx prisma migrate dev --name stage8_staff_tasks      # assignment + due fields
npx prisma migrate dev --name stage9_branding_uploads # secondaryColor + HotelGalleryImage
npx prisma migrate dev --name stage10_platform_crm     # hotel CRM fields, feature flags, onboarding, HotelCrmNote
npx prisma migrate dev --name stage11_billing_support  # HotelSubscription, Invoice, BillingQuery, SupportTicket(+Message)
npx prisma migrate dev --name stage12_guest_ordering   # MenuItem, GuestOrder(+Line/Message), featureGuestOrderingEnabled
npx prisma migrate dev --name platform_users            # PlatformUser (Loomstay back office); ticket assignee moves to it
npm run db:seed
npm run dev
```

> Uploaded files are stored under `public/uploads/` (git-ignored) and are
> created on demand — no manual folder setup needed.

> Stage 5 added no migration — it reuses `Hotel` fields already created in
> Stage 1. If you're upgrading an existing DB, you only need the migrate
> command for the stage you haven't applied yet. `prisma migrate` /
> `generate` download a query engine on first run — if you're behind a
> restrictive network, allow `binaries.prisma.sh`.

## Seeded staff logins

All seeded staff sign in at `/staff/login` for hotel `seaside`:

| Role | Email | Password | Access |
|---|---|---|---|
| Manager | `manager@seaside.test` | `manager123` | everything |
| Reception | `reception@seaside.test` | `reception123` | all requests/feedback, content + guide view-only |
| Housekeeping | `housekeeping@seaside.test` | `housekeeping123` | housekeeping + amenities requests only |
| Maintenance | `maintenance@seaside.test` | `maintenance123` | maintenance requests only |
| Content Admin | `content@seaside.test` | `content123` | content + guide edit only |
| Restaurant | `restaurant@seaside.test` | `restaurant123` | room service/minibar/drinks/snacks orders only |

## Seeded back-office (Loomstay internal) login

The platform CRM is a separate portal at `/platform/login` — this account is
**not** a hotel staff account, does not belong to any hotel, and never
appears in a hotel's staff list:

| Role | Email | Password |
|---|---|---|
| Platform user | `admin@loomstay.test` | `platform123` |

The guest portal is at `/g/seaside`, room `204`, with the access code printed
by `npm run db:seed`.

**Second demo hotel — Harbor View Inn**, for multi-hotel isolation testing:

| Role | Email | Password | Access |
|---|---|---|---|
| Manager | `manager@harborview.test` | `manager123` | everything at Harbor View Inn only |
| Reception | `reception@harborview.test` | `reception123` | Harbor View Inn only |

Guest portal at `/g/harborview`, room `1`, access code printed by
`npm run db:seed`. Its guest guide **and** guest ordering feature flags are
deliberately off — a live demo of Stage 11/12 feature-flag enforcement.
Starter plan trial with a 5-room / 3-staff limit (2 rooms / 2 staff already
seeded, so there's headroom to test hitting the limit from
`/platform`).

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

## Test the Stage 5 flow

1. **Manager edits content** — sign in as `manager@seaside.test` /
   `manager123`, open **Content**, change the Wi-Fi info or brand color, and
   save.
2. **Guest sees the update** — open `/g/seaside` as the seeded guest; the
   portal's info list reflects the change immediately.
3. **Reception view-only** — sign in as `reception@seaside.test` /
   `reception123`: **Content** is visible in the nav, but the page shows
   read-only fields, no save form.
4. **No access** — sign in as `housekeeping@seaside.test` /
   `housekeeping123`: there is no Content link at all.

## Test the Stage 6 flow

1. **Guest submits feedback** — open `/g/seaside`, sign in, open **Feedback**,
   submit a rating + category + message.
2. **Staff inbox** — sign in as `reception@seaside.test` / `reception123`,
   open **Feedback**: the new submission appears under Needs attention.
3. **Reply + internal note** — open it, send a public reply, add an internal
   note, and change status to Resolved.
4. **Guest sees the reply, not the note** — back in the guest's feedback
   thread, the staff reply appears; the internal note does not.
5. **No access** — sign in as `content@seaside.test` / `content123` or
   `housekeeping@seaside.test` / `housekeeping123`: neither has a Feedback
   link.
6. **Dashboard tile** — as Reception/Manager, the dashboard
   shows a "Needs attention" feedback count.

## Test the Stage 7 flow

1. **Guest browses the guide** — open `/g/seaside`, sign in, open **Hotel
   guide**: 7 published items grouped by category. The seeded draft ("Spa
   opening soon") does not appear.
2. **Manager/Content Admin edit** — sign in as `manager@seaside.test` /
   `manager123` (or `content@seaside.test` / `content123`), open **Guide**,
   edit an item or create a new one, and publish it.
3. **Reception view-only** — sign in as `reception@seaside.test` /
   `reception123`: **Guide** is visible, but items are read-only.
4. **No access** — Housekeeping and Maintenance have no Guide link.

## Test the Stage 8 flow

1. **Assign a request** — sign in as `manager@seaside.test` / `manager123` (or
   Reception), open the seeded housekeeping request in
   `/staff/requests`: it's already assigned to Sam Cole, due soon. Try
   reassigning it to a different staff member or department.
2. **My tasks** — sign in as `housekeeping@seaside.test` / `housekeeping123`,
   open **My tasks**: the housekeeping request assigned to Sam Cole appears
   with a "Due soon" badge.
3. **Overdue** — sign in as `maintenance@seaside.test` / `maintenance123`,
   open **My tasks**: the seeded maintenance request (assigned to Jordan Lee)
   shows an "Overdue" badge.
4. **Department isolation** — Maintenance cannot act on housekeeping-only
   requests and vice versa, unchanged from Stage 3's department gating.
5. **Dashboard** — as Manager/Reception, the dashboard shows a
   "My tasks" tile and a hotel-wide "Overdue" tile; as Housekeeping/
   Maintenance, only the "My tasks" tile appears.
6. **Guest privacy** — nothing in the guest-facing request/feedback pages
   mentions assignment, department, or due dates.

## Test the Stage 9 flow

1. **Upload branding** — sign in as `manager@seaside.test` / `manager123`,
   open **Content**, upload a logo image and a cover image, pick a brand
   colour and a secondary colour with the colour swatches, and save.
2. **Gallery** — in the Gallery section, upload two or three photos; each
   appears as a thumbnail with a "Remove" button on hover.
3. **Guest sees it** — use the "Preview guest portal ↗" link (or open
   `/g/seaside` directly) as the seeded guest: the uploaded logo and cover
   image appear in the portal header, and the gallery photos appear in a
   horizontally-scrolling strip.
4. **Fallback still works** — a hotel that has never uploaded a file keeps
   showing whatever `logoUrl`/`coverImageUrl` value it already had (both
   fields are plain strings; an upload just writes a new value into them).
5. **Reception view-only** — sign in as `reception@seaside.test` /
   `reception123`: **Content** shows the uploaded logo, cover, and gallery
   images read-only, with no upload controls.
6. **No access** — sign in as `housekeeping@seaside.test` /
   `housekeeping123` or `maintenance@seaside.test` / `maintenance123`: there
   is no Content link at all, unchanged from Stage 5.
7. **Upload validation** — try uploading a file larger than 5 MB, or a
   non-image file renamed with an image extension: both are rejected with an
   error message instead of being saved.

## Test the Stage 10 flow

1. **Back office sees all hotels** — sign in at `/platform/login` as
   `admin@loomstay.test` / `platform123`, open **Hotels**: both Seaside
   Boutique and Harbor View Inn are listed.
2. **Create a hotel** — `/platform/hotels/new`, fill in name + slug,
   create it, land on its (mostly empty) CRM detail page.
3. **Edit CRM fields** — on any hotel's detail page, change status, account
   health, contact info, etc., save, refresh — the values persist.
4. **Rooms/staff for any hotel** — open Harbor View Inn's **Rooms** and
   **Staff** pages, add a room and a staff user; the staff user gets a
   one-time temporary password shown in the UI.
5. **Activate/deactivate + reset password** — on the Staff page, deactivate
   a non-yourself staff user (their next sign-in attempt fails), reactivate
   them, and reset their password (new temp password shown once).
6. **Notes/follow-ups** — `/platform/hotels/<id>/notes`, add a note
   with a note type and optional follow-up date.
7. **No access for hotel staff** — sign in as `manager@seaside.test` or
   `housekeeping@seaside.test`: there is no Platform link anywhere in the
   hotel UI, the old `/staff/platform` URL no longer exists (404), and
   visiting `/platform/**` with a hotel staff session redirects to
   `/platform/login` — the hotel session is not accepted.
8. **Own-hotel isolation unchanged** — Manager/Reception at either hotel
   still only ever see their own hotel's stays/requests/feedback/guide/
   content — nothing new was scoped by a client-supplied hotel ID outside
   `/platform/**`.

## Test the Stage 11 flow

1. **Room limit blocks creation** — Harbor View Inn is seeded at 2/5 rooms
   on its Starter trial. Add 3 more rooms (now at the limit) — the next
   room is rejected with *"This hotel has reached its room limit for the
   current plan."*
2. **Raise the limit** — on the hotel detail page, edit the subscription's
   room limit upward; the previously-blocked room can now be added.
3. **Staff limit** — same test with staff users (seeded at 2/3).
4. **Subscription view** — the hotel detail page shows plan, status, trial
   dates, and current/limit/remaining for both rooms and staff.
5. **Feature flag enforcement** — Harbor View Inn's guest guide flag is
   seeded off: open `/g/harborview` as its seeded guest — there's no Hotel
   guide tile on the portal, and visiting `/g/harborview/guide` directly
   shows "not available" instead of guide content. Toggle the flag back on
   from the hotel CRM detail page and the tile/page return.
6. **Invoices** — `/platform/invoices`, create one for either hotel,
   open it, use **Mark paid** — status updates immediately.
7. **Billing queries** — `/platform/billing-queries`, create one,
   open it, change status/priority, add internal notes.
8. **Support ticket, hotel → platform** — sign in as
   `manager@harborview.test`, open **Support** in the nav → **New ticket**,
   submit one. Sign in at `/platform/login` as `admin@loomstay.test`, open
   **Tickets**, find it (filter by hotel if useful), reply, and add an
   internal note.
9. **Internal notes stay internal** — back as the Harbor View manager, open
   the same ticket: the platform reply is visible, the internal note is
   not.
10. **Support hidden when disabled** — if you turn off a hotel's
    `featureSupportTicketsEnabled` flag, its staff nav loses the **Support**
    link and `/staff/support` shows "not enabled" instead of the ticket
    list.
11. **Billing overview** — `/platform/billing` shows active MRR,
    overdue invoice count, and rolls up every hotel's subscription.

## Test the Stage 12 flow

1. **Guest browses and orders** — sign in at `/g/seaside` as the seeded
   guest, open **Order room service & amenities** from the portal, add a
   couple of items (mix a Restaurant-owned item like the club sandwich with
   a Housekeeping-owned item like extra towels), add an instruction, pick a
   payment method, and place the order.
2. **Guest tracks status** — the new order appears under "Your orders";
   open it to see the thread and total.
3. **Reception/Manager see everything** — sign in as
   `reception@seaside.test` or `manager@seaside.test`, open **Orders**: the
   new order (and the seeded ones) are listed.
4. **Restaurant sees its department only** — sign in as
   `restaurant@seaside.test` / `restaurant123`: the mixed order and the
   seeded room-service order both appear (they contain a Restaurant-owned
   line); a Housekeeping-only order would not.
5. **Housekeeping sees its department only** — sign in as
   `housekeeping@seaside.test`: the same mixed order appears (it has a
   Housekeeping-owned line too — each department sees its own part of a
   shared order); Maintenance would see neither unless an item is
   department `MAINTENANCE`.
6. **Reply, internal note, status** — open the order as Restaurant staff,
   send a public reply, add an internal note, and update the status; a
   reply on a `NEW` order auto-advances it to `ACCEPTED`.
7. **Guest sees the reply, not the note** — back in the guest's order
   thread, the staff reply appears; the internal note does not.
8. **Menu management** — sign in as Manager or `content@seaside.test`,
   open **Menu**, edit an item's price/availability, or add a new one
   (`/staff/menu/items/new`) with an image upload.
9. **Stay report + dashboard** — the stay detail page for the active stay
   lists the new order under Orders and records `ORDER_CREATED`/
   `ORDER_STATUS`/`ORDER_REPLY` on the timeline; the dashboard shows an
   "Open orders" tile for any role that can view orders.
10. **Feature flag blocks ordering** — Harbor View Inn has
    `featureGuestOrderingEnabled` off: its portal has no ordering tile,
    `/g/harborview/orders` shows "not available", and `POST
    /api/guest/orders` returns 403 if called directly.
11. **Platform CRM** — a hotel's detail page under `/platform/hotels`
    shows "Open orders" and "Menu items" counts, and the ordering flag is
    listed alongside the other feature toggles.
12. **Nothing else broke** — requests, feedback, guide, tasks, branding,
    platform CRM, billing, and support tickets all still work exactly as
    in Stage 1–11.

## Test the Stage 13 flow

1. **Staff sidebar** — sign in as any staff role and confirm the sidebar
   shows only the sections that role has permission for (e.g.
   `housekeeping@seaside.test` sees Operations/Guest Experience but no
   Branding & info/Commerce group); the current page is highlighted.
2. **Mobile sidebar** — resize the browser to ~375px width: the sidebar
   collapses behind a hamburger button in the top bar, opens as a
   slide-over, and no page has horizontal scroll.
3. **Dashboard** — confirm KPI cards, section ordering (Stays → Requests →
   Feedback → Orders → My tasks → hotel-wide overdue), and empty states
   render correctly for a role with no assigned items.
4. **Platform CRM** — sign in at `/platform/login` as
   `admin@loomstay.test`, open a hotel under **Hotels**, and click through
   the Overview /
   Subscription / Limits / Notes / Usage tabs; edit a field on the Overview
   tab (which itself has inner Feature access / Onboarding tabs) and save —
   confirm it still round-trips through the same API and nothing is lost
   switching between the inner tabs first.
5. **Module pages still work** — for each of `/staff/stays`,
   `/staff/requests`, `/staff/feedback`, `/staff/tasks`, `/staff/content`,
   `/staff/guide`, `/staff/menu`, `/staff/orders`, `/staff/support`: open
   the list, open a detail page, and confirm every existing action (reply,
   internal note, status change, assignment, create item) still works
   exactly as before.
6. **Guest portal** — sign in at `/g/seaside`, confirm the portal, requests,
   feedback, guide, and ordering pages render with the new form/button
   styling, brand colors are unchanged, and creating a request/feedback/
   order still works end to end.
7. **Nothing else broke** — every Stage 1–12 behavior (role-based access,
   multi-hotel isolation, feature flags, billing, support tickets) is
   unchanged; this stage only touched markup.

## Verify

```bash
npm run typecheck   # clean after prisma generate has run
npm run build
```

## Not in scope (by design)

The dashboard is a live operational snapshot, not analytics — no historical
trends, charts, or reporting. Stage 8's assignment model is intentionally
minimal (department/staff/due date only) — not a full project-management
system (no subtasks, no time tracking, no recurring tasks). Stage 9 image
uploads are local-disk storage for the demo (`public/uploads/`), not a cloud
object store — a real deployment would need one. Stage 10/11's Platform CRM
is deliberately minimal too: no platform action audit log, no real Stripe/
card payment processing, and no PDF invoice generation. Stage 12's ordering
is real (room service, minibar, amenities) but payment is still manual —
charge to room / pay at reception / cash-card manual / complimentary only,
no card capture; also no order assignment to a specific staff member, no
refunds/partial cancellation, no inventory/stock counts, and no
order-processing UI inside Platform CRM (orders stay hotel-scoped under
`/staff/orders`). Stage 13 is UI/UX only — no new business feature, no
schema change, no icon package (hand-written inline SVGs instead), and no
`next/font` (network access at build time was avoided; hierarchy comes
from size/weight/spacing on the existing system font stack). Also not in
scope: payments, PMS, digital keys, native app, WhatsApp, bookings, or AI
concierge.
