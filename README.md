# Loomstay — Stages 1–9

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
- **Stage 9** — real branding, theme, and image upload (this release).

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

## Stage 5 — what's new

- **`/staff/content`** — staff-managed hotel branding and guest-facing info,
  reusing the `Hotel` fields already in the schema (name, brand color, logo
  URL, cover image URL, Wi-Fi/parking/breakfast/checkout/emergency info). No
  schema change.
- **Role split**: Manager, Content Admin, and Platform Admin can edit;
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
  and status controls. Manager, Reception, and Platform Admin only — Content
  Admin, Housekeeping, and Maintenance have no access.
- **Feedback on the stay report and timeline** — the stay detail page lists
  that stay's feedback and records feedback submitted / staff replied /
  status changed as timeline events.
- **Dashboard tile** — "Needs attention" feedback count (status new or
  acknowledged), shown only to Manager, Reception, and Platform Admin.

## Stage 7 — what's new

- **`GuideItem` model** (migration `stage7_guest_guide`) — staff-authored
  guide entries with a title, body, category (hotel info / facilities /
  policies / transport / local area / FAQ / emergency / other), and a
  published flag.
- **`/staff/guide`** — create, edit, and publish/unpublish guide items.
  Reuses the Stage 5 content permissions: Manager, Content Admin, and
  Platform Admin can edit; Reception can view only; Housekeeping and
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
  Manager, Reception, and Platform Admin can assign or reassign to a staff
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
  Manager, Reception, and Platform Admin only.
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
- **Same role split as Stage 5** — Manager, Content Admin, and Platform Admin
  can upload/edit; Reception can view (including uploaded images) but not
  edit; Housekeeping and Maintenance have no Content access at all. No new
  role logic — the upload routes reuse `canEditContent`.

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
| Platform Admin | `platform@seaside.test` | `platform123` | everything |

The guest portal is at `/g/seaside`, room `204`, with the access code printed
by `npm run db:seed`.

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
6. **Dashboard tile** — as Reception/Manager/Platform Admin, the dashboard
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
   Reception/Platform Admin), open the seeded housekeeping request in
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
5. **Dashboard** — as Manager/Reception/Platform Admin, the dashboard shows a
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
object store — a real deployment would need one. Also not in scope:
dining/food ordering, payments, PMS, digital keys, native app, WhatsApp,
bookings, or AI concierge.
