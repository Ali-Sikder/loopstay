import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getStaffSession, canViewOrders, canActOnOrder } from "@/lib/staff-session";
import { ORDER_STATUS_LABEL, ORDER_STATUS_BADGE, PAYMENT_METHOD_LABEL } from "@/lib/orders";
import { formatCurrency } from "@/lib/billing";
import { formatDateTime } from "@/lib/requests";
import PageHeader from "@/components/ui/PageHeader";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import StaffOrderPanel from "./StaffOrderPanel";

export default async function StaffOrderDetail(props: { params: Promise<{ orderId: string }> }) {
  const params = await props.params;
  const session = await getStaffSession();
  if (!session) redirect("/staff/login");
  if (!canViewOrders(session.role)) {
    return <div><p className="text-sm text-slate-600">Your role ({session.role}) does not have access to orders.</p></div>;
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
    return <div><p className="text-sm text-slate-600">This order is handled by another department.</p></div>;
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
    <div>
      <PageHeader
        title="Order"
        back={{ href: "/staff/orders", label: "Orders" }}
        action={<Badge tone={ORDER_STATUS_BADGE[order.status]}>{ORDER_STATUS_LABEL[order.status]}</Badge>}
      />
      <div className="-mt-4 mb-6">
        <Link href={`/staff/stays/${order.stayId}`} className="text-sm text-brand hover:underline">View stay</Link>
      </div>

      <Card bodyClassName="p-0" className="mb-6">
        <dl className="grid grid-cols-2 gap-px overflow-hidden bg-slate-100 sm:grid-cols-3">
          {reportItems.map((item) => (
            <div key={item.label} className="bg-white p-4">
              <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">{item.label}</dt>
              <dd className="mt-1 text-sm text-slate-800">{item.value}</dd>
            </div>
          ))}
        </dl>
      </Card>

      <Card title="Items" className="mb-6" bodyClassName="p-0">
        <ul className="divide-y divide-slate-100">
          {order.lines.map((line) => (
            <li key={line.id} className="flex items-center justify-between px-5 py-3 text-sm">
              <span>{line.itemName} ×{line.quantity}</span>
              <span className="text-slate-500">{formatCurrency(line.lineTotal, line.currency)}</span>
            </li>
          ))}
        </ul>
        {order.instructions ? (
          <p className="border-t border-slate-100 px-5 py-3 text-sm text-amber-900 bg-amber-50">
            <span className="font-medium">Special instructions:</span> {order.instructions}
          </p>
        ) : null}
      </Card>

      <Card title="Conversation" className="mb-6">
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
      </Card>

      <StaffOrderPanel orderId={order.id} status={order.status} />
    </div>
  );
}
