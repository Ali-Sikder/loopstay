import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getGuestSession } from "@/lib/guest-session";
import { formatInDisplayTz, timeGreeting } from "@/lib/dates";
import CopyButton from "@/components/ui/CopyButton";
import {
  SparklesIcon, WrenchIcon, ConciergeBellIcon, BookIcon, CoffeeIcon, StarIcon,
  WifiIcon, MessageIcon, ChevronRightIcon, ClockIcon, MapPinIcon, BellIcon,
} from "@/components/ui/Icon";
import LogoutButton from "./LogoutButton";

function formatCheckout(date: Date): string {
  return formatInDisplayTz(date, { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
}

const SERVICE_TILE_TONES = [
  "bg-mint text-forest",
  "bg-amber-50 text-amber-800",
  "bg-sky-50 text-sky-700",
  "bg-terracotta-50 text-terracotta-700",
  "bg-violet-50 text-violet-700",
  "bg-emerald-50 text-emerald-700",
];

export default async function PortalPage(props: { params: Promise<{ hotelSlug: string }> }) {
  const params = await props.params;
  const session = await getGuestSession();
  if (!session || session.hotelSlug !== params.hotelSlug) redirect(`/g/${params.hotelSlug}`);

  const hotel = await prisma.hotel.findUnique({
    where: { slug: session.hotelSlug },
    select: {
      name: true, logoUrl: true, coverImageUrl: true,
      wifiInfo: true, parkingInfo: true, breakfastInfo: true, checkoutInfo: true, emergencyInfo: true,
      galleryImages: { orderBy: { sortOrder: "asc" }, select: { id: true, url: true } },
      featureGuestRequestsEnabled: true, featureFeedbackEnabled: true, featureGuideEnabled: true,
      featureGuestOrderingEnabled: true,
    },
  });

  const openRequests = await prisma.guestRequest.count({
    where: { stayId: session.stayId, status: { in: ["NEW", "IN_PROGRESS"] } },
  });

  const firstName = session.guestName.split(" ")[0];
  const base = `/g/${params.hotelSlug}`;

  // "How can we help?" grid — one tap into the right workflow.
  const services = [
    hotel?.featureGuestRequestsEnabled
      ? { label: "Housekeeping", hint: "Towels, cleaning & linen", href: `${base}/requests?new=1&type=HOUSEKEEPING`, icon: SparklesIcon }
      : null,
    hotel?.featureGuestRequestsEnabled
      ? { label: "Maintenance", hint: "Report something broken", href: `${base}/requests?new=1&type=MAINTENANCE`, icon: WrenchIcon }
      : null,
    hotel?.featureGuestRequestsEnabled
      ? { label: "Front desk", hint: "Questions & late checkout", href: `${base}/requests?new=1&type=RECEPTION`, icon: ConciergeBellIcon }
      : null,
    hotel?.featureGuestOrderingEnabled
      ? { label: "Room service", hint: "Food, drinks & amenities", href: `${base}/orders`, icon: CoffeeIcon }
      : null,
    hotel?.featureGuideEnabled
      ? { label: "Hotel guide", hint: "Hours, facilities & local tips", href: `${base}/guide`, icon: BookIcon }
      : null,
    hotel?.featureFeedbackEnabled
      ? { label: "Feedback", hint: "Private note to the hotel", href: `${base}/feedback`, icon: StarIcon }
      : null,
  ].filter((s): s is NonNullable<typeof s> => s !== null);

  const stayDetails = [
    { label: "Parking", value: hotel?.parkingInfo, icon: MapPinIcon },
    { label: "Breakfast", value: hotel?.breakfastInfo, icon: CoffeeIcon },
    { label: "Checkout", value: hotel?.checkoutInfo, icon: ClockIcon },
    { label: "Emergency", value: hotel?.emergencyInfo, icon: BellIcon },
  ].filter((i) => i.value);

  return (
    <main className="mx-auto min-h-screen max-w-md px-4 py-6 sm:px-5">
      {/* Branded stay header */}
      <header className="overflow-hidden rounded-2xl bg-brand text-white shadow-lift">
        {hotel?.coverImageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={hotel.coverImageUrl} alt="" className="h-36 w-full object-cover" />
        ) : null}
        <div className="p-6">
          <div className="flex items-center gap-2.5">
            {hotel?.logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={hotel.logoUrl} alt="" className="h-9 w-9 rounded-full bg-white/15 object-contain p-0.5" />
            ) : null}
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-white/80">{hotel?.name}</p>
          </div>
          <h1 className="hg-display mt-3 text-3xl">
            {timeGreeting()}, {firstName}
          </h1>
          <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
            <span className="rounded-full bg-white/15 px-3 py-1 font-semibold">Room {session.roomNumber}</span>
            <span className="rounded-full bg-white/15 px-3 py-1">Checkout {formatCheckout(session.checkOutAt)}</span>
          </div>
        </div>
      </header>

      {/* Open requests shortcut */}
      {hotel?.featureGuestRequestsEnabled && openRequests > 0 ? (
        <Link
          href={`${base}/requests`}
          className="mt-4 flex items-center gap-3 rounded-2xl border border-mist bg-white p-4 shadow-card transition hover:-translate-y-0.5 hover:shadow-lift"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-terracotta-50 text-terracotta-600">
            <MessageIcon />
          </span>
          <span className="flex-1">
            <span className="block text-sm font-semibold text-ink">
              {openRequests} open request{openRequests > 1 ? "s" : ""}
            </span>
            <span className="block text-xs text-slate-500">Tap to see replies and updates</span>
          </span>
          <ChevronRightIcon className="text-slate-400" />
        </Link>
      ) : null}

      {/* Wi-Fi — the #1 thing guests look for; copy actually copies. */}
      {hotel?.wifiInfo ? (
        <div className="mt-4 flex items-center gap-3 rounded-2xl border border-mist bg-white p-4 shadow-card">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-mint text-forest">
            <WifiIcon />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-ink">Wi-Fi</p>
            <p className="truncate text-xs text-slate-500">{hotel.wifiInfo}</p>
          </div>
          <CopyButton value={hotel.wifiInfo} label="Copy" copiedLabel="Copied ✓" />
        </div>
      ) : null}

      {/* Service grid */}
      {services.length > 0 ? (
        <section className="mt-7">
          <h2 className="mb-3 text-[11px] font-bold uppercase tracking-[0.14em] text-slate-500">How can we help?</h2>
          <div className="grid grid-cols-2 gap-3">
            {services.map(({ label, hint, href, icon: Icon }, i) => (
              <Link
                key={label}
                href={href}
                className="group flex min-h-[44px] flex-col gap-2.5 rounded-2xl border border-mist bg-white p-4 shadow-card transition hover:-translate-y-0.5 hover:border-forest-300 hover:shadow-lift"
              >
                <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${SERVICE_TILE_TONES[i % SERVICE_TILE_TONES.length]}`}>
                  <Icon />
                </span>
                <span>
                  <span className="block text-sm font-semibold text-ink">{label}</span>
                  <span className="mt-0.5 block text-xs text-slate-500">{hint}</span>
                </span>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {/* Stay details */}
      {stayDetails.length > 0 ? (
        <section className="mt-7">
          <h2 className="mb-3 text-[11px] font-bold uppercase tracking-[0.14em] text-slate-500">Your stay at a glance</h2>
          <ul className="space-y-2.5">
            {stayDetails.map(({ label, value, icon: Icon }) => (
              <li key={label} className="flex items-start gap-3 rounded-2xl border border-mist bg-white p-4">
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-cream text-forest-500">
                  <Icon width={16} height={16} />
                </span>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wide text-slate-500">{label}</p>
                  <p className="mt-0.5 whitespace-pre-wrap text-sm text-slate-700">{value}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {/* Gallery */}
      {hotel?.galleryImages && hotel.galleryImages.length > 0 ? (
        <section className="mt-7">
          <h2 className="mb-3 text-[11px] font-bold uppercase tracking-[0.14em] text-slate-500">Around the hotel</h2>
          <div className="flex gap-3 overflow-x-auto pb-1">
            {hotel.galleryImages.map((img) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={img.id} src={img.url} alt="" className="h-24 w-32 shrink-0 rounded-xl object-cover" />
            ))}
          </div>
        </section>
      ) : null}

      <div className="mt-9">
        <LogoutButton hotelSlug={params.hotelSlug} />
      </div>
    </main>
  );
}
