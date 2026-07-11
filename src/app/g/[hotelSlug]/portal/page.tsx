import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getGuestSession } from "@/lib/guest-session";
import { formatInDisplayTz } from "@/lib/dates";
import LogoutButton from "./LogoutButton";

function formatCheckout(date: Date): string {
  return formatInDisplayTz(date, { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
}

export default async function PortalPage(props: { params: Promise<{ hotelSlug: string }> }) {
  const params = await props.params;
  const session = await getGuestSession();
  if (!session || session.hotelSlug !== params.hotelSlug) redirect(`/g/${params.hotelSlug}`);

  const hotel = await prisma.hotel.findUnique({
    where: { slug: session.hotelSlug },
    select: {
      name: true, brandColor: true, secondaryColor: true, logoUrl: true, coverImageUrl: true,
      wifiInfo: true, parkingInfo: true, breakfastInfo: true, checkoutInfo: true, emergencyInfo: true,
      galleryImages: { orderBy: { sortOrder: "asc" }, select: { id: true, url: true } },
      featureGuestRequestsEnabled: true, featureFeedbackEnabled: true, featureGuideEnabled: true,
      featureGuestOrderingEnabled: true,
    },
  });

  const openRequests = await prisma.guestRequest.count({
    where: { stayId: session.stayId, status: { in: ["NEW", "IN_PROGRESS"] } },
  });

  const isReturning = session.totalStays > 1;
  const firstName = session.guestName.split(" ")[0];
  const info = [
    { label: "Wi-Fi", value: hotel?.wifiInfo },
    { label: "Parking", value: hotel?.parkingInfo },
    { label: "Breakfast", value: hotel?.breakfastInfo },
    { label: "Checkout", value: hotel?.checkoutInfo },
    { label: "Emergency", value: hotel?.emergencyInfo },
  ].filter((i) => i.value);

  return (
    <main className="mx-auto min-h-screen max-w-md px-4 py-8 sm:px-5"
      style={{
        ["--brand-color" as string]: hotel?.brandColor ?? "#0f766e",
        ["--brand-secondary-color" as string]: hotel?.secondaryColor ?? "#f59e0b",
      }}>
      <header className="overflow-hidden rounded-2xl bg-brand text-white shadow-sm">
        {hotel?.coverImageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          (<img src={hotel.coverImageUrl} alt="" className="h-32 w-full object-cover" />)
        ) : null}
        <div className="p-6">
          <p className="text-sm/relaxed opacity-90">{isReturning ? `Welcome back, ${firstName}` : `Welcome, ${firstName}`}</p>
          <div className="mt-1 flex items-center gap-2">
            {hotel?.logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              (<img src={hotel.logoUrl} alt="" className="h-8 w-8 rounded-full bg-white/10 object-contain" />)
            ) : null}
            <h1 className="text-xl font-semibold">{hotel?.name}</h1>
          </div>
          <div className="mt-4 flex items-center justify-between text-sm">
            <div><p className="opacity-80">Room</p><p className="text-lg font-medium">{session.roomNumber}</p></div>
            <div className="text-right"><p className="opacity-80">Checkout</p><p className="font-medium">{formatCheckout(session.checkOutAt)}</p></div>
          </div>
        </div>
      </header>
      {hotel?.featureGuestRequestsEnabled ? (
        <section className="mt-6 grid grid-cols-2 gap-3">
          <Link href={`/g/${params.hotelSlug}/requests`}
            className="rounded-xl border border-slate-200 bg-white p-4 transition hover:border-slate-300 hover:shadow-sm">
            <p className="font-medium">Requests &amp; messages</p>
            <p className="mt-1 text-sm text-slate-500">
              {openRequests > 0 ? `${openRequests} open` : "Ask for anything"}
            </p>
          </Link>
          <Link href={`/g/${params.hotelSlug}/requests?new=1`}
            className="rounded-xl bg-brand/10 p-4 transition hover:bg-brand/20">
            <p className="font-medium text-brand">New request</p>
            <p className="mt-1 text-sm text-brand/80">Housekeeping, maintenance…</p>
          </Link>
        </section>
      ) : null}
      <section className="mt-6">
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">Hotel information</h2>
        {info.length > 0 ? (
          <ul className="space-y-3">
            {info.map((item) => (
              <li key={item.label} className="rounded-xl border border-slate-200 bg-white p-4">
                <p className="text-xs font-medium uppercase tracking-wide text-slate-400">{item.label}</p>
                <p className="mt-1 text-sm text-slate-700">{item.value}</p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-slate-500">Hotel information will appear here once your hotel adds it.</p>
        )}
      </section>
      {hotel?.galleryImages && hotel.galleryImages.length > 0 ? (
        <section className="mt-6">
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-brand-secondary">Gallery</h2>
          <div className="flex gap-3 overflow-x-auto pb-1">
            {hotel.galleryImages.map((img) => (
              // eslint-disable-next-line @next/next/no-img-element
              (<img
                key={img.id}
                src={img.url}
                alt=""
                className="h-24 w-32 shrink-0 rounded-xl object-cover"
              />)
            ))}
          </div>
        </section>
      ) : null}
      {hotel?.featureGuideEnabled || hotel?.featureFeedbackEnabled ? (
        <section className="mt-6 grid grid-cols-2 gap-3">
          {hotel?.featureGuideEnabled ? (
            <Link href={`/g/${params.hotelSlug}/guide`}
              className="rounded-xl border border-slate-200 bg-white p-4 transition hover:border-slate-300 hover:shadow-sm">
              <p className="font-medium">Hotel guide</p>
              <p className="mt-1 text-sm text-slate-500">Facilities, policies &amp; more</p>
            </Link>
          ) : null}
          {hotel?.featureFeedbackEnabled ? (
            <Link href={`/g/${params.hotelSlug}/feedback`}
              className="rounded-xl border border-slate-200 bg-white p-4 transition hover:border-slate-300 hover:shadow-sm">
              <p className="font-medium">Feedback</p>
              <p className="mt-1 text-sm text-slate-500">Tell us how your stay is going</p>
            </Link>
          ) : null}
        </section>
      ) : null}
      {hotel?.featureGuestOrderingEnabled ? (
        <section className="mt-6">
          <Link href={`/g/${params.hotelSlug}/orders`}
            className="block rounded-xl bg-brand/10 p-4 transition hover:bg-brand/20">
            <p className="font-medium text-brand">Order room service &amp; amenities</p>
            <p className="mt-1 text-sm text-brand/80">Food, drinks, minibar, towels, toiletries &amp; more</p>
          </Link>
        </section>
      ) : null}
      <div className="mt-8"><LogoutButton hotelSlug={params.hotelSlug} /></div>
    </main>
  );
}
