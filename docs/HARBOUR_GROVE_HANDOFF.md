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

## Work in progress
- Phase 3: guest portal redesign

## Work remaining
- Guest portal redesign (login, portal home w/ service grid + Wi-Fi copy +
  bottom nav, requests + status timeline + conversation, guide, orders,
  feedback)
- Staff shell (navy sidebar w/ property pill + identity) + dashboard
- Staff operational modules (requests master-detail, stays, tasks, checkin,
  feedback, guide, content, menu, orders, support)
- Platform administration
- Final validation (lint, typecheck, build, tests, audit) + draft PR

## Files/routes changed so far
- `tailwind.config.ts` — full Harbour Grove palette
- `src/app/globals.css` — CSS variable tokens, body defaults, focus ring,
  reduced motion
- `docs/HARBOUR_GROVE_HANDOFF.md` — this file

## Validation completed
- Phase 1: `npm run lint`, `npm run typecheck` after token changes.

## Known errors / failing checks
- None known at this checkpoint.

## Next action
Phase 2: restyle `src/components/ui/*` (Button, Card, Badge, PageHeader,
EmptyState, StatCard, Table, Tabs, Alert, FormField) and add Toast,
ConfirmDialog, Skeleton, CopyButton, Spinner. Then commit checkpoint 2.
