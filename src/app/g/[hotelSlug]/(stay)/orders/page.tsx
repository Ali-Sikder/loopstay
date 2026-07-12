import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getGuestSession } from "@/lib/guest-session";
import { ORDER_STATUS_LABEL, ORDER_STATUS_BADGE } from "@/lib/orders";
import { formatCurrency } from "@/lib/billing";
import { formatDateTime } from "@/lib/requests";
import Badge from "@/components/ui/Badge";
import EmptyState from "@/components/ui/EmptyState";
import { ShoppingBagIcon, ChevronRightIcon } from "@/components/ui/Icon";
import GuestPageHeader from "../GuestPageHeader";
import MenuBrowser from "./MenuBrowser";

export default async function GuestOrdersPage(props: { params: Promise<{ hotelSlug: string }> }) {
  const params = await props.params;
  const session = await getGuestSession();
  if (!session || session.hotelSlug !== params.hotelSlug) {
    redirect(`/g/${params.hotelSlug}`);
  }

  const hotel = await prisma.hotel.findUnique({ where: { slug: session.hotelSlug }, select: { featureGuestOrderingEnabled: true } });
  if (!hotel?.featureGuestOrderingEnabled) {
    return (
      <main className="mx-auto min-h-screen max-w-md px-4 py-6 sm:px-5">
        <GuestPageHeader backHref={`/g/${params.hotelSlug}/portal`} backLabel="Back to portal" title="Order" />
        <div className="mt-6"><EmptyState title="Ordering isn't available for this hotel." description="Please contact reception and they'll be happy to help." /></div>
      </main>
    );
  }

  const [items, orders] = await Promise.all([
    prisma.menuItem.findMany({
      where: { hotelId: session.hotelId, available: true },
      orderBy: [{ category: "asc" }, { sortOrder: "asc" }, { name: "asc" }],
      select: { id: true, name: true, category: true, description: true, price: true, currency: true, complimentary: true, imageUrl: true },
    }),
    prisma.guestOrder.findMany({
      where: { stayId: session.stayId },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return (
    <main className="mx-auto min-h-screen max-w-md px-4 py-6 sm:px-5">
      <GuestPageHeader
        backHref={`/g/${params.hotelSlug}/portal`}
        backLabel="Back to portal"
        title="Room service & amenities"
        subtitle={`Room ${session.roomNumber} · Delivered to your door`}
      />

      <section className="mt-6">
        {items.length === 0 ? (
          <EmptyState
            icon={<ShoppingBagIcon />}
            title="Nothing available to order right now."
            description="Check back later, or contact reception if you need something urgently."
          />
        ) : (
          <MenuBrowser hotelSlug={params.hotelSlug} items={items} />
        )}
      </section>

      <section className="mt-8">
        <h2 className="mb-3 text-[11px] font-bold uppercase tracking-[0.14em] text-slate-500">Your orders</h2>
        {orders.length === 0 ? (
          <EmptyState icon={<ShoppingBagIcon />} title="You haven't placed any orders yet." />
        ) : (
          <ul className="space-y-2.5">
            {orders.map((o) => (
              <li key={o.id}>
                <Link
                  href={`/g/${params.hotelSlug}/orders/${o.id}`}
                  className="flex items-center gap-3 rounded-2xl border border-mist bg-white p-4 shadow-card transition hover:-translate-y-0.5 hover:border-forest-300 hover:shadow-lift"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-ink">{formatCurrency(o.totalAmount, o.currency)}</span>
                      <Badge tone={ORDER_STATUS_BADGE[o.status]}>{ORDER_STATUS_LABEL[o.status]}</Badge>
                    </div>
                    <p className="mt-1 text-xs text-slate-500">{formatDateTime(o.createdAt)}</p>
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
