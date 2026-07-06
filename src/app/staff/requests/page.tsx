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
    return <p className="rounded-xl border border-dashed border-slate-200 bg-white p-4 text-sm text-slate-400">{empty}</p>;
  }
  return (
    <ul className="space-y-2">
      {rows.map((r) => (
        <li key={r.id}>
          <Link
            href={`/staff/requests/${r.id}`}
            className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 transition hover:border-slate-300 hover:shadow-sm"
          >
            <div>
              <div className="flex items-center gap-2">
                <span className={`rounded-full border px-2 py-0.5 text-xs font-medium ${PRIORITY_BADGE[r.priority]}`}>
                  {PRIORITY_LABEL[r.priority]}
                </span>
                <span className="font-medium">{TYPE_LABEL[r.type]}</span>
                {r.overdue ? (
                  <span className="rounded-full border border-red-200 bg-red-50 px-2 py-0.5 text-xs font-medium text-red-700">Overdue</span>
                ) : r.dueSoon ? (
                  <span className="rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-700">Due soon</span>
                ) : null}
              </div>
              <p className="mt-1 text-sm text-slate-500">
                Room {r.roomNumber} · {r.guestName} · {formatDateTime(r.updatedAt)}
                {r.assignedToName ? ` · Assigned: ${r.assignedToName}` : ""}
              </p>
            </div>
            <span className={`rounded-full border px-2.5 py-1 text-xs font-medium ${STATUS_BADGE[r.status]}`}>
              {STATUS_LABEL[r.status]}
            </span>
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
      <main className="mx-auto max-w-2xl px-6 py-16">
        <h1 className="text-xl font-semibold">Requests</h1>
        <p className="mt-2 text-sm text-slate-600">
          Your role ({session.role}) does not have access to requests.
        </p>
      </main>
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
    <main className="mx-auto max-w-2xl px-6 py-10">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold">Requests</h1>
        <p className="text-sm text-slate-500">
          {session.name}
          {allowedTypes ? ` · ${allowedTypes.map((t) => TYPE_LABEL[t]).join(", ")}` : " · all departments"}
        </p>
      </div>

      <section className="mb-8">
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-amber-600">Open ({open.length})</h2>
        <RequestList rows={open} empty="No open requests." />
      </section>

      <section>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">Resolved ({resolved.length})</h2>
        <RequestList rows={resolved} empty="Nothing resolved yet." />
      </section>
    </main>
  );
}
