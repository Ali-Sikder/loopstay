import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getGuestSession } from "@/lib/guest-session";
import { safeBrandColor } from "@/lib/branding";
import GuestLoginForm from "./GuestLoginForm";

export default async function GuestLoginPage(props: { params: Promise<{ hotelSlug: string }> }) {
  const params = await props.params;
  const hotel = await prisma.hotel.findUnique({
    where: { slug: params.hotelSlug },
    select: { name: true, slug: true, brandColor: true, logoUrl: true },
  });
  if (!hotel) notFound();
  const session = await getGuestSession();
  if (session && session.hotelSlug === hotel.slug) redirect(`/g/${hotel.slug}/portal`);
  return (
    <main
      className="flex min-h-screen flex-col items-center justify-center bg-cream px-5 py-12 sm:px-6"
      style={{ ["--brand-color" as string]: safeBrandColor(hotel.brandColor) }}
    >
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          {hotel.logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={hotel.logoUrl} alt={hotel.name} className="mx-auto mb-5 h-14 w-auto" />
          ) : null}
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-brand">Welcome to</p>
          <h1 className="hg-display mt-1 text-4xl text-ink">{hotel.name}</h1>
          <p className="mt-3 text-sm text-slate-500">
            Enter your room number and the access code from your check-in card to open your stay.
          </p>
        </div>
        <div className="rounded-2xl border border-mist bg-white p-5 shadow-card">
          <GuestLoginForm hotelSlug={hotel.slug} />
        </div>
        <p className="mt-6 text-center text-xs text-slate-500">
          No app to download — everything runs in your browser.
          <br />
          Trouble signing in? Please contact reception.
        </p>
      </div>
    </main>
  );
}
