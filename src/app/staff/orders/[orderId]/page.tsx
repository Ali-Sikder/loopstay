import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getStaffSession, canViewOrders, canActOnOrder } from "@/lib/staff-session";
import { ORDER_STATUS_LABEL, ORDER_STATUS_BADGE, PAYMENT_METHOD_LABEL } from "@/lib/orders";
import { formatCurrency } from "@/lib/billing";
import { formatDateTime } from "@/lib/requests";
import StaffOrderPanel from "./StaffOrderPanel";

export default async function StaffOrderDetail({ params }: { params: { orderId: string } }) {
  const session = await getStaffSession();
  if (!session) redirect("/staff/login");
  if (!canViewOrders(session.role)) {
    return (
      <main className="mx-auto max-w-2xl px-6 py-16">
        <p className="text-sm text-slate-600">Your role ({session.role}) does not have access to orders.</p>
      </main>
    );
  }

  const order = await prisma.guestOrder.findFirst({
    where: { id: params.orderId, hotelId: session.hotelId },
    include: {
      guestProfile: true,
      stay: { include: { room: true } },
      lines: true,
      messages: { orderBy: { createdAt: "asc" } },
    },
  });
  if (!order) notFound();
  if (!canActOnOrder(session.role, order.lines.map((l) => l.department))) {
    return (
      <main className="mx-auto max-w-2xl px-6 py-16">
        <p className="text-sm text-slate-600">This order is handled by another department.</p>
      </main>
    );
  }

  const reportItems = [
    { label: "Guest", value: order.guestProfile.name },
    { label: "Room", value: order.stay.room.number },
    { label: "Payment method", value: PAYMENT_METHOD_LABEL[order.paymentMethod] || order.paymentMethod },
    { label: "Total", value: formatCurrency(order.totalAmount, order.currency) },
    { label: "Created", value: formatDateTime(order.createdAt) },
    { label: "Updated", value: formatDateTime(order.updatedAt) },
  ];

  return (
    <main className="mx-auto max-w-2xl px-6 py-10">
      <Link href="/staff/orders" className="text-sm text-brand hover:underline">← Back to orders</Link>

      <div className="mt-4 flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Order</h1>
          <Link href={`/staff/stays/${order.stayId}`} className="text-sm text-brand hover:underline">View stay</Link>
        </div>
        <span className={`rounded-full border px-2.5 py-1 text-xs font-medium ${ORDER_STATUS_BADGE[order.status]}`}>
          {ORDER_STATUS_LABEL[order.status]}
        </span>
      </div>

      <dl className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-slate-200 bg-slate-200 sm:grid-cols-3">
        {reportItems.map((item) => (
          <div key={item.label} className="bg-white p-4">
            <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">{item.label}</dt>
            <dd className="mt-1 text-sm text-slate-800">{item.value}</dd>
          </div>
        ))}
      </dl>

      <section className="mt-6">
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">Items</h2>
        <ul className="divide-y divide-slate-100 overflow-hidden rounded-xl border border-slate-200 bg-white">
          {order.lines.map((line) => (
            <li key={line.id} className="flex items-center justify-between px-4 py-3 text-sm">
              <span>{line.itemName} ×{line.quantity}</span>
              <span className="text-slate-500">{formatCurrency(line.lineTotal, line.currency)}</span>
            </li>
          ))}
        </ul>
        {order.instructions ? (
          <p className="mt-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-sm text-amber-900">
            <span className="font-medium">Special instructions:</span> {order.instructions}
          </p>
        ) : null}
      </section>

      <section className="mt-6">
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">Conversation</h2>
        <div className="space-y-3">
          {order.messages.map((m) => {
            const fromGuest = m.author === "GUEST";
            if (m.internal) {
              return (
                <div key={m.id} className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-sm">
                  <p className="text-amber-900">{m.body}</p>
                  <p className="mt-1 text-[11px] text-amber-700">Internal note · {m.authorName} · {formatDateTime(m.createdAt)}</p>
                </div>
              );
            }
            return (
              <div key={m.id} className={fromGuest ? "flex justify-start" : "flex justify-end"}>
                <div className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm ${fromGuest ? "border border-slate-200 bg-white text-slate-800" : "bg-brand text-white"}`}>
                  <p>{m.body}</p>
                  <p className={`mt-1 text-[11px] ${fromGuest ? "text-slate-400" : "text-white/70"}`}>
                    {m.authorName}{fromGuest ? " (guest)" : ""} · {formatDateTime(m.createdAt)}
                  </p>
                </div>
              </div>
            );
          })}
          {order.messages.length === 0 ? <p className="text-sm text-slate-400">No messages yet.</p> : null}
        </div>
      </section>

      <StaffOrderPanel orderId={order.id} status={order.status} />
    </main>
  );
}
