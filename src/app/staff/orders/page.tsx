import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getStaffSession, canViewOrders, visibleOrderDepartments } from "@/lib/staff-session";
import { ORDER_STATUS_LABEL, ORDER_STATUS_BADGE, ORDER_OPEN_STATUSES } from "@/lib/orders";
import { formatCurrency } from "@/lib/billing";
import { formatDateTime } from "@/lib/requests";

type Row = {
  id: string;
  status: keyof typeof ORDER_STATUS_LABEL;
  guestName: string;
  roomNumber: string;
  updatedAt: Date;
  totalAmount: number;
  currency: string;
  itemSummary: string;
};

function OrderList({ rows, empty }: { rows: Row[]; empty: string }) {
  if (rows.length === 0) {
    return <p className="rounded-xl border border-dashed border-slate-200 bg-white p-4 text-sm text-slate-400">{empty}</p>;
  }
  return (
    <ul className="space-y-2">
      {rows.map((r) => (
        <li key={r.id}>
          <Link href={`/staff/orders/${r.id}`}
            className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 transition hover:border-slate-300 hover:shadow-sm">
            <div>
              <p className="font-medium">{r.itemSummary}</p>
              <p className="mt-1 text-sm text-slate-500">
                Room {r.roomNumber} · {r.guestName} · {formatCurrency(r.totalAmount, r.currency)} · {formatDateTime(r.updatedAt)}
              </p>
            </div>
            <span className={`rounded-full border px-2.5 py-1 text-xs font-medium ${ORDER_STATUS_BADGE[r.status]}`}>
              {ORDER_STATUS_LABEL[r.status]}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default async function StaffOrdersPage() {
  const session = await getStaffSession();
  if (!session) redirect("/staff/login");
  if (!canViewOrders(session.role)) {
    return (
      <main className="mx-auto max-w-2xl px-6 py-16">
        <h1 className="text-xl font-semibold">Orders</h1>
        <p className="mt-2 text-sm text-slate-600">Your role ({session.role}) does not have access to orders.</p>
      </main>
    );
  }

  const allowedDepartments = visibleOrderDepartments(session.role);
  const orders = await prisma.guestOrder.findMany({
    where: {
      hotelId: session.hotelId,
      ...(allowedDepartments ? { lines: { some: { department: { in: allowedDepartments } } } } : {}),
    },
    include: { guestProfile: true, stay: { include: { room: true } }, lines: true },
    orderBy: { updatedAt: "desc" },
  });

  const rows: Row[] = orders.map((o) => ({
    id: o.id, status: o.status, guestName: o.guestProfile.name, roomNumber: o.stay.room.number,
    updatedAt: o.updatedAt, totalAmount: o.totalAmount, currency: o.currency,
    itemSummary: o.lines.map((l) => (l.quantity > 1 ? `${l.itemName} ×${l.quantity}` : l.itemName)).join(", "),
  }));

  const open = rows.filter((r) => ORDER_OPEN_STATUSES.includes(r.status));
  const resolved = rows.filter((r) => !ORDER_OPEN_STATUSES.includes(r.status));

  return (
    <main className="mx-auto max-w-2xl px-6 py-10">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold">Orders</h1>
        <p className="text-sm text-slate-500">
          {session.name}
          {allowedDepartments ? ` · ${allowedDepartments.join(", ")}` : " · all departments"}
        </p>
      </div>

      <section className="mb-8">
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-amber-600">Open ({open.length})</h2>
        <OrderList rows={open} empty="No open orders." />
      </section>

      <section>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">Resolved ({resolved.length})</h2>
        <OrderList rows={resolved} empty="Nothing resolved yet." />
      </section>
    </main>
  );
}
