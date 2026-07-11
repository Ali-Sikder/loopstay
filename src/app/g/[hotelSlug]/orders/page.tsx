import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getGuestSession } from "@/lib/guest-session";
import { ORDER_STATUS_LABEL, ORDER_STATUS_BADGE } from "@/lib/orders";
import { formatCurrency } from "@/lib/billing";
import { formatDateTime } from "@/lib/requests";
import Badge from "@/components/ui/Badge";
import EmptyState from "@/components/ui/EmptyState";
import { ShoppingBagIcon } from "@/components/ui/Icon";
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
      <main className="mx-auto min-h-screen max-w-md px-4 py-8 sm:px-5">
        <Link href={`/g/${params.hotelSlug}/portal`} className="text-sm text-brand hover:underline">← Back to portal</Link>
        <h1 className="mt-3 text-xl font-semibold">Order</h1>
        <div className="mt-6"><EmptyState title="Ordering isn't available for this hotel." /></div>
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
    <main className="mx-auto min-h-screen max-w-md px-4 py-8 sm:px-5">
      <Link href={`/g/${params.hotelSlug}/portal`} className="text-sm text-brand hover:underline">← Back to portal</Link>
      <h1 className="mt-3 text-xl font-semibold">Order room service &amp; amenities</h1>
      <p className="text-sm text-slate-500">Room {session.roomNumber}</p>

      <section className="mt-6">
        {items.length === 0 ? (
          <EmptyState title="Nothing available to order right now." />
        ) : (
          <MenuBrowser hotelSlug={params.hotelSlug} items={items} />
        )}
      </section>

      <section className="mt-8">
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">Your orders</h2>
        {orders.length === 0 ? (
          <EmptyState icon={<ShoppingBagIcon />} title="You haven't placed any orders yet." />
        ) : (
          <ul className="space-y-2">
            {orders.map((o) => (
              <li key={o.id}>
                <Link href={`/g/${params.hotelSlug}/orders/${o.id}`}
                  className="block rounded-xl border border-slate-200 bg-white p-4 transition hover:border-slate-300 hover:shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="font-medium">{formatCurrency(o.totalAmount, o.currency)}</span>
                    <Badge tone={ORDER_STATUS_BADGE[o.status]}>{ORDER_STATUS_LABEL[o.status]}</Badge>
                  </div>
                  <p className="mt-1 text-xs text-slate-400">{formatDateTime(o.createdAt)}</p>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
