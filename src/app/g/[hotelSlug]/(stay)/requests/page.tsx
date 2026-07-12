import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getGuestSession } from "@/lib/guest-session";
import {
  REQUEST_TYPES,
  TYPE_LABEL,
  STATUS_LABEL,
  STATUS_BADGE,
  formatDateTime,
} from "@/lib/requests";
import Badge from "@/components/ui/Badge";
import EmptyState from "@/components/ui/EmptyState";
import { InboxIcon, ChevronRightIcon } from "@/components/ui/Icon";
import GuestPageHeader from "../GuestPageHeader";
import NewRequestForm from "./NewRequestForm";

export default async function GuestRequestsPage(
  props: {
    params: Promise<{ hotelSlug: string }>;
    searchParams: Promise<{ new?: string; type?: string }>;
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
      <main className="mx-auto min-h-screen max-w-md px-4 py-6 sm:px-5">
        <GuestPageHeader backHref={`/g/${params.hotelSlug}/portal`} backLabel="Back to portal" title="Requests & messages" />
        <div className="mt-6">
          <EmptyState
            title="Requests aren't available for this hotel."
            description="Please contact reception directly and they'll be happy to help."
          />
        </div>
      </main>
    );
  }

  const requests = await prisma.guestRequest.findMany({
    where: { stayId: session.stayId },
    orderBy: { createdAt: "desc" },
  });

  const initialType = REQUEST_TYPES.includes(searchParams.type ?? "") ? searchParams.type : undefined;

  return (
    <main className="mx-auto min-h-screen max-w-md px-4 py-6 sm:px-5">
      <GuestPageHeader
        backHref={`/g/${params.hotelSlug}/portal`}
        backLabel="Back to portal"
        title="Requests & messages"
        subtitle={`Room ${session.roomNumber} · We'll reply right here`}
      />

      <section className="mt-6">
        <NewRequestForm
          hotelSlug={params.hotelSlug}
          startOpen={searchParams.new === "1"}
          initialType={initialType}
        />
      </section>

      <section className="mt-7">
        <h2 className="mb-3 text-[11px] font-bold uppercase tracking-[0.14em] text-slate-500">Your requests</h2>
        {requests.length === 0 ? (
          <EmptyState
            icon={<InboxIcon />}
            title="You have no requests yet."
            description="Need towels, a repair, or a hand with anything? Send a request above and the team will get right on it."
          />
        ) : (
          <ul className="space-y-2.5">
            {requests.map((r) => (
              <li key={r.id}>
                <Link
                  href={`/g/${params.hotelSlug}/requests/${r.id}`}
                  className="flex items-center gap-3 rounded-2xl border border-mist bg-white p-4 shadow-card transition hover:-translate-y-0.5 hover:border-forest-300 hover:shadow-lift"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-sm font-semibold text-ink">{TYPE_LABEL[r.type]}</span>
                      <Badge tone={STATUS_BADGE[r.status]}>{STATUS_LABEL[r.status]}</Badge>
                    </div>
                    <p className="mt-1 text-xs text-slate-500">{formatDateTime(r.createdAt)}</p>
                  </div>
                  <ChevronRightIcon className="shrink-0 text-slate-400" />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
