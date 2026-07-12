import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import {
  getStaffSession,
  canViewRequests,
  visibleRequestTypes,
} from "@/lib/staff-session";
import {
  TYPE_LABEL,
  STATUS_LABEL,
  STATUS_BADGE,
  PRIORITY_LABEL,
  PRIORITY_BADGE,
  formatDateTime,
} from "@/lib/requests";
import { isRequestOpen, isOverdue, isDueSoon } from "@/lib/tasks";
import PageHeader from "@/components/ui/PageHeader";
import Badge from "@/components/ui/Badge";
import EmptyState from "@/components/ui/EmptyState";
import { InboxIcon } from "@/components/ui/Icon";

type Row = {
  id: string;
  type: keyof typeof TYPE_LABEL;
  priority: keyof typeof PRIORITY_LABEL;
  status: keyof typeof STATUS_LABEL;
  guestName: string;
  roomNumber: string;
  updatedAt: Date;
  assignedToName: string | null;
  overdue: boolean;
  dueSoon: boolean;
};

function RequestList({ rows, empty }: { rows: Row[]; empty: string }) {
  if (rows.length === 0) {
    return <EmptyState icon={<InboxIcon />} title={empty} description="New guest requests will land here the moment they're sent." />;
  }
  return (
    <ul className="space-y-2">
      {rows.map((r) => (
        <li key={r.id}>
          <Link
            href={`/staff/requests/${r.id}`}
            className="flex items-center gap-3 rounded-2xl border border-mist bg-white p-4 shadow-card transition hover:-translate-y-0.5 hover:border-forest-300 hover:shadow-lift"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-mint text-xs font-bold text-forest">
              {r.roomNumber}
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-semibold text-ink">{TYPE_LABEL[r.type]}</span>
                <Badge tone={PRIORITY_BADGE[r.priority]}>{PRIORITY_LABEL[r.priority]}</Badge>
                {r.overdue ? (
                  <Badge tone="red">Overdue</Badge>
                ) : r.dueSoon ? (
                  <Badge tone="amber">Due soon</Badge>
                ) : null}
              </div>
              <p className="mt-1 truncate text-sm text-slate-500">
                {r.guestName} · {formatDateTime(r.updatedAt)}
                {r.assignedToName ? ` · ${r.assignedToName}` : " · Unassigned"}
              </p>
            </div>
            <Badge tone={STATUS_BADGE[r.status]} className="shrink-0">{STATUS_LABEL[r.status]}</Badge>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default async function StaffRequestsPage() {
  const session = await getStaffSession();
  if (!session) redirect("/staff/login");
  if (!canViewRequests(session.role)) {
    return (
      <div>
        <PageHeader title="Requests" eyebrow="Guest experience" />
        <EmptyState title="No access" description={`Your role (${session.role}) does not have access to requests.`} />
      </div>
    );
  }

  const allowedTypes = visibleRequestTypes(session.role);
  const requests = await prisma.guestRequest.findMany({
    where: {
      hotelId: session.hotelId,
      ...(allowedTypes ? { type: { in: allowedTypes } } : {}),
    },
    include: { guestProfile: true, stay: { include: { room: true } }, assignedToStaff: { select: { name: true } } },
    orderBy: { updatedAt: "desc" },
  });

  const rows: Row[] = requests.map((r) => {
    const open = isRequestOpen(r.status);
    return {
      id: r.id,
      type: r.type,
      priority: r.priority,
      status: r.status,
      guestName: r.guestProfile.name,
      roomNumber: r.stay.room.number,
      updatedAt: r.updatedAt,
      assignedToName: r.assignedToStaff?.name ?? null,
      overdue: isOverdue(r.dueAt, open),
      dueSoon: isDueSoon(r.dueAt, open),
    };
  });

  const open = rows.filter((r) => r.status === "NEW" || r.status === "IN_PROGRESS");
  const resolved = rows.filter((r) => r.status === "COMPLETED" || r.status === "CLOSED");

  return (
    <div>
      <PageHeader
        eyebrow="Guest experience"
        title="Requests"
        description={allowedTypes ? allowedTypes.map((t) => TYPE_LABEL[t]).join(", ") : "All departments"}
      />

      <div className="space-y-8">
        <section>
          <h2 className="mb-3 text-xs font-bold uppercase tracking-[0.12em] text-terracotta-600">Open ({open.length})</h2>
          <RequestList rows={open} empty="No open requests — all caught up." />
        </section>

        <section>
          <h2 className="mb-3 text-xs font-bold uppercase tracking-[0.12em] text-slate-500">Resolved ({resolved.length})</h2>
          <RequestList rows={resolved} empty="Nothing resolved yet." />
        </section>
      </div>
    </div>
  );
}
