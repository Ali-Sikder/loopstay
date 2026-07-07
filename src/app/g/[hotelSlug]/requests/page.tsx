import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getGuestSession } from "@/lib/guest-session";
import {
  TYPE_LABEL,
  STATUS_LABEL,
  STATUS_BADGE,
  PRIORITY_LABEL,
  PRIORITY_BADGE,
  formatDateTime,
} from "@/lib/requests";
import NewRequestForm from "./NewRequestForm";

export default async function GuestRequestsPage({
  params,
  searchParams,
}: {
  params: { hotelSlug: string };
  searchParams: { new?: string };
}) {
  const session = await getGuestSession();
  if (!session || session.hotelSlug !== params.hotelSlug) {
    redirect(`/g/${params.hotelSlug}`);
  }

  const hotel = await prisma.hotel.findUnique({ where: { slug: session.hotelSlug }, select: { featureGuestRequestsEnabled: true } });
  if (!hotel?.featureGuestRequestsEnabled) {
    return (
      <main className="mx-auto min-h-screen max-w-md px-5 py-8">
        <Link href={`/g/${params.hotelSlug}/portal`} className="text-sm text-brand hover:underline">← Back to portal</Link>
        <h1 className="mt-3 text-xl font-semibold">Requests &amp; messages</h1>
        <p className="mt-6 rounded-xl border border-dashed border-slate-200 bg-white p-4 text-sm text-slate-400">
          Requests aren&apos;t available for this hotel.
        </p>
      </main>
    );
  }

  const requests = await prisma.guestRequest.findMany({
    where: { stayId: session.stayId },
    orderBy: { createdAt: "desc" },
  });

  return (
    <main className="mx-auto min-h-screen max-w-md px-5 py-8">
      <Link href={`/g/${params.hotelSlug}/portal`} className="text-sm text-brand hover:underline">
        ← Back to portal
      </Link>
      <h1 className="mt-3 text-xl font-semibold">Requests &amp; messages</h1>
      <p className="text-sm text-slate-500">Room {session.roomNumber}</p>

      <section className="mt-6">
        <NewRequestForm hotelSlug={params.hotelSlug} startOpen={searchParams.new === "1"} />
      </section>

      <section className="mt-6">
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">Your requests</h2>
        {requests.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-200 bg-white p-4 text-sm text-slate-400">
            You have no requests yet.
          </p>
        ) : (
          <ul className="space-y-2">
            {requests.map((r) => (
              <li key={r.id}>
                <Link
                  href={`/g/${params.hotelSlug}/requests/${r.id}`}
                  className="block rounded-xl border border-slate-200 bg-white p-4 transition hover:border-slate-300 hover:shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium">{TYPE_LABEL[r.type]}</span>
                    <span className={`rounded-full border px-2 py-0.5 text-xs font-medium ${STATUS_BADGE[r.status]}`}>
                      {STATUS_LABEL[r.status]}
                    </span>
                  </div>
                  <div className="mt-1 flex items-center gap-2 text-xs text-slate-400">
                    <span className={`rounded-full border px-1.5 py-0.5 font-medium ${PRIORITY_BADGE[r.priority]}`}>
                      {PRIORITY_LABEL[r.priority]}
                    </span>
                    <span>{formatDateTime(r.createdAt)}</span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
