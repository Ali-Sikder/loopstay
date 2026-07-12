import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getGuestSession } from "@/lib/guest-session";
import { ORDER_STATUS_LABEL, ORDER_STATUS_BADGE, PAYMENT_METHOD_LABEL } from "@/lib/orders";
import { formatCurrency } from "@/lib/billing";
import { formatDateTime } from "@/lib/requests";
import Badge from "@/components/ui/Badge";
import GuestPageHeader from "../../GuestPageHeader";
import GuestOrderReplyForm from "./GuestOrderReplyForm";

export default async function GuestOrderThread(
  props: {
    params: Promise<{ hotelSlug: string; orderId: string }>;
  }
) {
  const params = await props.params;
  const session = await getGuestSession();
  if (!session || session.hotelSlug !== params.hotelSlug) {
    redirect(`/g/${params.hotelSlug}`);
  }

  const order = await prisma.guestOrder.findFirst({
    where: { id: params.orderId, stayId: session.stayId },
    include: {
      lines: true,
      // Guests never see staff-only internal notes.
      messages: { where: { internal: false }, orderBy: { createdAt: "asc" } },
    },
  });
  if (!order) notFound();

  const closed = order.status === "COMPLETED" || order.status === "CANCELLED";

  return (
    <main className="mx-auto min-h-screen max-w-md px-4 py-6 sm:px-5">
      <GuestPageHeader
        backHref={`/g/${params.hotelSlug}/orders`}
        backLabel="All orders"
        title="Your order"
      />
      <div className="mt-2 flex items-center gap-2 text-xs text-slate-500">
        <Badge tone={ORDER_STATUS_BADGE[order.status]}>{ORDER_STATUS_LABEL[order.status]}</Badge>
        <span>{formatDateTime(order.createdAt)}</span>
      </div>

      <section className="mt-4 rounded-2xl border border-mist bg-white p-4 shadow-card">
        <ul className="space-y-1.5 text-sm">
          {order.lines.map((line) => (
            <li key={line.id} className="flex justify-between text-slate-700">
              <span>{line.itemName} ×{line.quantity}</span>
              <span>{formatCurrency(line.lineTotal, line.currency)}</span>
            </li>
          ))}
        </ul>
        <p className="mt-3 flex justify-between border-t border-mist pt-3 text-sm font-bold text-ink">
          <span>Total</span>
          <span>{formatCurrency(order.totalAmount, order.currency)}</span>
        </p>
        <p className="mt-1.5 text-xs text-slate-500">Payment: {PAYMENT_METHOD_LABEL[order.paymentMethod] || order.paymentMethod}</p>
        {order.instructions ? (
          <p className="mt-2 rounded-lg bg-cream p-2.5 text-sm text-slate-600">
            <span className="font-semibold">Instructions:</span> {order.instructions}
          </p>
        ) : null}
      </section>

      <section className="mt-6 space-y-3">
        {order.messages.map((m) => {
          const fromGuest = m.author === "GUEST";
          return (
            <div key={m.id} className={fromGuest ? "flex justify-end" : "flex justify-start"}>
              <div
                className={`max-w-[85%] px-4 py-2.5 text-sm ${
                  fromGuest
                    ? "rounded-2xl rounded-br-md bg-brand text-white"
                    : "rounded-2xl rounded-bl-md border border-mist bg-white text-slate-700"
                }`}
              >
                <p className="whitespace-pre-wrap">{m.body}</p>
                <p className={`mt-1 text-[11px] ${fromGuest ? "text-white/70" : "text-slate-400"}`}>
                  {fromGuest ? "You" : m.authorName} · {formatDateTime(m.createdAt)}
                </p>
              </div>
            </div>
          );
        })}
      </section>

      <section className="mt-6">
        {closed ? (
          <p className="rounded-2xl border border-mist bg-cream p-3 text-center text-sm text-slate-600">
            This order is {ORDER_STATUS_LABEL[order.status].toLowerCase()}.
          </p>
        ) : null}
        <div className="mt-3">
          <GuestOrderReplyForm orderId={order.id} />
        </div>
      </section>
    </main>
  );
}
