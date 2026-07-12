# Harbour Grove product UI — handoff & progress

## Objective
Apply the "Loomstay Harbour Grove" design system (derived from the approved
marketing website in `/website` — do NOT modify that folder) to the real SaaS
product: guest portal, staff workspace, and platform administration. Preserve
all APIs, auth, permissions, guest access-code/stay-expiry security, hotel
data isolation, and routes.

## Branch
`claude/harbour-grove-product-ui` (branched from `main` @ 9788489)

## Design decisions (important)
- **Token strategy:** Tailwind (already in the app) is the token carrier.
  `tailwind.config.ts` re-tunes the legacy utility families so all existing
  markup harmonises without touching every file:
  - `slate` → warm grey-green neutrals (#F8F6F0 … #172A28 Dark Ink)
  - `sky` → Coastal Navy tints (700 = #18344A exactly)
  - `emerald` → Success Green (500 = #4F917B)
  - `red` → Error Red (500 = #B75D56)
  - `amber` → Soft Amber (500 = #D8A34E)
  - `violet` → Muted Olive (500 = #66745B)
  - New named families: `forest`, `navy`, `olive`, `ivory`, `cream`, `mint`,
    `mist`, `ink`, `terracotta`, plus `shadow-lift` / `shadow-card`.
- `--brand-color` (hotel accent) default changed `#0f766e` → `#173D37`
  (Deep Forest). Prisma schema default NOT changed (no migration needed;
  code-level fallbacks updated instead).
- Typography: `font-sans` = Arial/Helvetica; `font-serif` = Georgia.
  `.hg-display` helper for serif page headings. No external fonts.
- Focus: global 3px mint ring (`--hg-focus: #7FB8A4`) via `:focus-visible`.
- Reduced motion respected globally in `globals.css`.
- Status colour semantics (used in `src/lib/*` badge maps):
  New = Terracotta · In progress = Navy · Resolved = Success Green ·
  Due soon = Amber · Overdue/failed = Error Red · Closed = neutral.

## Work completed
- [x] Repo audit (structure, UI kit, badge maps, shells, schema)
- [x] Branch created
- [x] Harbour Grove tokens: `tailwind.config.ts`, `src/app/globals.css`
- [x] UI kit restyled: Button (loading/pressed/lift), Card (hover lift),
      Badge (+terracotta/navy/olive tones), PageHeader (serif display),
      EmptyState, StatCard (+href → linked workflow cards), Table, Tabs,
      Alert, FormField (+error prop, 44px inputs, mint focus)
- [x] New components: Spinner, Skeleton/SkeletonCard/SkeletonPage, Toast,
      ConfirmDialog, CopyButton; new icons in Icon.tsx (Check, Wifi, Sparkles,
      Wrench, Bell, ConciergeBell, MapPin, Coffee, Message, Clock,
      ChevronRight, ArrowRight, Home, DoorOpen)
- [x] Status maps: requests/feedback/orders NEW → terracotta; URGENT priority
      → terracotta; IN_PROGRESS stays navy (sky remap)

- [x] Guest portal redesign:
      - `(stay)` route group added under `src/app/g/[hotelSlug]/` — URLs are
        UNCHANGED (verified in build output); adds shared layout with brand
        vars + `GuestBottomNav` + `loading.tsx` skeleton
      - `src/lib/branding.ts`: `safeBrandColor` WCAG contrast fallback to
        Deep Forest; `timeGreeting`/`displayHour` added to `src/lib/dates.ts`
      - Login page: cream backdrop, serif welcome, card form
      - Portal home: branded header (greeting, room/checkout chips), open-
        requests shortcut, real Wi-Fi CopyButton, 2-col "How can we help?"
        service grid (deep links w/ ?type= preselect), stay details, gallery
      - Requests: list restyle, form w/ field validation + initialType,
        detail w/ Received→In progress→Resolved timeline + sent confirmation
        (?sent=1) + chat bubbles (guest=brand right, hotel=white left)
      - Guide: category icon tiles (olive/mint/navy per category)
      - Feedback: privacy explainer, 44px star rating, validation
      - Orders: menu cards w/ selected state, 44px steppers, sticky cart
        count pill, order detail w/ instructions + totals
      All guest session/stay-expiry checks preserved (layout adds a check,
      pages keep their own).

- [x] Staff shell: Coastal Navy sidebar (property pill, grouped nav, forest
      active states, signed-in identity at bottom, mobile close button),
      white topbar w/ Loomstay mark, ivory workspace; staff login on cream
      w/ serif heading; `staff/loading.tsx` skeleton
- [x] Staff dashboard: attention-first grid of linked StatCards (all real DB
      metrics — open requests, my overdue/due-soon, checkouts due, feedback,
      active orders, hotel-wide overdue, in-house), request priority chips,
      checkout list

- [x] Staff operational modules:
      - Requests inbox: ticket-style rows (room chip, priority/overdue
        badges, assignee), terracotta "Open" section header
      - Request detail: master-detail on lg screens (left rail of open
        in-scope requests, active highlighted; routes unchanged)
      - StaffRequestPanel / StaffFeedbackPanel / StaffOrderPanel: success
        Toasts, Button loading states, field validation on reply/note
      - CheckoutButton: proper ConfirmDialog + success toast (destructive
        action confirmation)
      - Section headers + card hover styles normalised across stays, tasks,
        feedback, orders, guide, menu, support
      - Off-palette fixes: brand SVG marks → Deep Forest, tasks rose →
        terracotta, ContentForm colour fallbacks → #173D37/#66745B

- [x] Platform administration: Coastal Navy header + login (mint mark, white
      card form on navy, kit components), forest active nav pill, sky-200
      secondary text, `loading.tsx` skeleton, NEW/URGENT platform badges →
      terracotta (tickets, billing queries). Security boundary untouched —
      platform stays fully separate from hotel staff navigation.

- [x] Final validation (see below)

## Work in progress
- (none — all planned implementation work complete)

## Work remaining
- (none — branch is ready for review as a draft PR)

## Files/routes changed so far
- `tailwind.config.ts` — full Harbour Grove palette
- `src/app/globals.css` — CSS variable tokens, body defaults, focus ring,
  reduced motion
- `docs/HARBOUR_GROVE_HANDOFF.md` — this file

## Validation completed (final)
- `npm run lint` — pass (0 warnings)
- `npm run typecheck` — pass
- `npm run build` — pass; route list confirms all guest/staff/platform URLs
  unchanged (the `(stay)` route group does not alter URLs)
- `npm audit --omit=dev` — 0 vulnerabilities
- `npm test` — no test script exists in the main app (nothing to run)
- Runtime smoke (local `next start` + seeded dev DB): `/`, `/g/seaside`,
  `/staff/login`, `/platform/login` all 200 with Harbour Grove markup;
  staff login API → dashboard → requests → request detail (master-detail
  rail, reply/note panels) all 200
- `git diff main -- website/` — empty; `/website` untouched
- No `.env`/secrets committed (working tree checked each checkpoint)

## Known errors / failing checks
- None known. Note: no automated test suite exists in the main app.

## Next action
Review the draft PR. Optional follow-ups (not started): Toast on guest-side
actions beyond requests, master-detail rails for feedback/orders like
requests, visual regression screenshots.
