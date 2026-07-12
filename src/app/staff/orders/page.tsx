import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getStaffSession, canViewOrders, visibleOrderDepartments } from "@/lib/staff-session";
import { ORDER_STATUS_LABEL, ORDER_STATUS_BADGE, ORDER_OPEN_STATUSES } from "@/lib/orders";
import { formatCurrency } from "@/lib/billing";
import { formatDateTime } from "@/lib/requests";
import PageHeader from "@/components/ui/PageHeader";
import Badge from "@/components/ui/Badge";
import EmptyState from "@/components/ui/EmptyState";
import { ShoppingBagIcon } from "@/components/ui/Icon";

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
    return <EmptyState icon={<ShoppingBagIcon />} title={empty} />;
  }
  return (
    <ul className="space-y-2">
      {rows.map((r) => (
        <li key={r.id}>
          <Link href={`/staff/orders/${r.id}`}
            className="flex items-center justify-between rounded-2xl border border-mist bg-white p-4 shadow-card transition hover:-translate-y-0.5 hover:border-forest-300 hover:shadow-lift">
            <div>
              <p className="font-medium">{r.itemSummary}</p>
              <p className="mt-1 text-sm text-slate-500">
                Room {r.roomNumber} · {r.guestName} · {formatCurrency(r.totalAmount, r.currency)} · {formatDateTime(r.updatedAt)}
              </p>
            </div>
            <Badge tone={ORDER_STATUS_BADGE[r.status]}>{ORDER_STATUS_LABEL[r.status]}</Badge>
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
      <div>
        <PageHeader title="Orders" />
        <EmptyState title="No access" description={`Your role (${session.role}) does not have access to orders.`} />
      </div>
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
    <div>
      <PageHeader
        title="Orders"
        description={`${session.name}${allowedDepartments ? ` · ${allowedDepartments.join(", ")}` : " · all departments"}`}
      />

      <div className="space-y-8">
        <section>
          <h2 className="mb-3 text-xs font-bold uppercase tracking-[0.12em] text-terracotta-600">Open ({open.length})</h2>
          <OrderList rows={open} empty="No open orders." />
        </section>

        <section>
          <h2 className="mb-3 text-xs font-bold uppercase tracking-[0.12em] text-slate-500">Resolved ({resolved.length})</h2>
          <OrderList rows={resolved} empty="Nothing resolved yet." />
        </section>
      </div>
    </div>
  );
}
