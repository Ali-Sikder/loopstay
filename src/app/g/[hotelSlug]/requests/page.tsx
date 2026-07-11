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
import Badge from "@/components/ui/Badge";
import EmptyState from "@/components/ui/EmptyState";
import { InboxIcon } from "@/components/ui/Icon";
import NewRequestForm from "./NewRequestForm";

export default async function GuestRequestsPage(
  props: {
    params: Promise<{ hotelSlug: string }>;
    searchParams: Promise<{ new?: string }>;
  }
) {
  const searchParams = await props.searchParams;
  const params = await props.params;
  const session = await getGuestSession();
  if (!session || session.hotelSlug !== params.hotelSlug) {
    redirect(`/g/${params.hotelSlug}`);
  }

  const hotel = await prisma.hotel.findUnique({ where: { slug: session.hotelSlug }, select: { featureGuestRequestsEnabled: true } });
  if (!hotel?.featureGuestRequestsEnabled) {
    return (
      <main className="mx-auto min-h-screen max-w-md px-4 py-8 sm:px-5">
        <Link href={`/g/${params.hotelSlug}/portal`} className="text-sm text-brand hover:underline">← Back to portal</Link>
        <h1 className="mt-3 text-xl font-semibold">Requests &amp; messages</h1>
        <div className="mt-6"><EmptyState title="Requests aren't available for this hotel." /></div>
      </main>
    );
  }

  const requests = await prisma.guestRequest.findMany({
    where: { stayId: session.stayId },
    orderBy: { createdAt: "desc" },
  });

  return (
    <main className="mx-auto min-h-screen max-w-md px-4 py-8 sm:px-5">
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
          <EmptyState icon={<InboxIcon />} title="You have no requests yet." />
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
                    <Badge tone={STATUS_BADGE[r.status]}>{STATUS_LABEL[r.status]}</Badge>
                  </div>
                  <div className="mt-1 flex items-center gap-2 text-xs text-slate-400">
                    <Badge tone={PRIORITY_BADGE[r.priority]}>{PRIORITY_LABEL[r.priority]}</Badge>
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
