import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import {
  getStaffSession,
  canViewRequests,
  canActOnRequest,
} from "@/lib/staff-session";
import {
  TYPE_LABEL,
  STATUS_LABEL,
  STATUS_BADGE,
  PRIORITY_LABEL,
  PRIORITY_BADGE,
  formatDateTime,
} from "@/lib/requests";
import {
  canAssign,
  isRequestOpen,
  isOverdue,
  isDueSoon,
  toDatetimeLocalValue,
  DEPARTMENT_LABEL,
} from "@/lib/tasks";
import StaffRequestPanel from "./StaffRequestPanel";
import AssignmentPanel from "@/app/staff/AssignmentPanel";

export default async function StaffRequestDetail({
  params,
}: {
  params: { requestId: string };
}) {
  const session = await getStaffSession();
  if (!session) redirect("/staff/login");
  if (!canViewRequests(session.role)) {
    return (
      <main className="mx-auto max-w-2xl px-6 py-16">
        <p className="text-sm text-slate-600">
          Your role ({session.role}) does not have access to requests.
        </p>
      </main>
    );
  }

  const request = await prisma.guestRequest.findFirst({
    where: { id: params.requestId, hotelId: session.hotelId },
    include: {
      guestProfile: true,
      stay: { include: { room: true } },
      messages: { orderBy: { createdAt: "asc" } },
      assignedToStaff: { select: { id: true, name: true } },
    },
  });
  if (!request) notFound();
  if (!canActOnRequest(session.role, request.type)) {
    return (
      <main className="mx-auto max-w-2xl px-6 py-16">
        <p className="text-sm text-slate-600">
          This request is handled by another department.
        </p>
      </main>
    );
  }

  const open = isRequestOpen(request.status);
  const overdue = isOverdue(request.dueAt, open);
  const dueSoon = isDueSoon(request.dueAt, open);
  const staffCanAssign = canAssign(session.role);
  const staffOptions = staffCanAssign
    ? (await prisma.staffUser.findMany({
        where: { hotelId: session.hotelId, role: { not: "CONTENT_ADMIN" } },
        select: { id: true, name: true, role: true },
        orderBy: { name: "asc" },
      }))
    : [];

  const reportItems = [
    { label: "Guest", value: request.guestProfile.name },
    { label: "Room", value: request.stay.room.number },
    { label: "Type", value: TYPE_LABEL[request.type] },
    { label: "Created", value: formatDateTime(request.createdAt) },
    { label: "Assigned to", value: request.assignedToStaff?.name ?? (request.assignedDepartment ? DEPARTMENT_LABEL[request.assignedDepartment] : "Unassigned") },
    { label: "Due", value: request.dueAt ? formatDateTime(request.dueAt) : "No due date" },
  ];

  return (
    <main className="mx-auto max-w-2xl px-6 py-10">
      <Link href="/staff/requests" className="text-sm text-brand hover:underline">
        ← Back to requests
      </Link>

      <div className="mt-4 flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-semibold">{TYPE_LABEL[request.type]}</h1>
          <div className="mt-1 flex items-center gap-2">
            <span className={`rounded-full border px-2 py-0.5 text-xs font-medium ${PRIORITY_BADGE[request.priority]}`}>
              {PRIORITY_LABEL[request.priority]}
            </span>
            <Link href={`/staff/stays/${request.stayId}`} className="text-sm text-brand hover:underline">
              View stay
            </Link>
          </div>
        </div>
        <div className="flex flex-col items-end gap-1">
          <span className={`rounded-full border px-2.5 py-1 text-xs font-medium ${STATUS_BADGE[request.status]}`}>
            {STATUS_LABEL[request.status]}
          </span>
          {overdue ? (
            <span className="rounded-full border border-red-200 bg-red-50 px-2 py-0.5 text-xs font-medium text-red-700">Overdue</span>
          ) : dueSoon ? (
            <span className="rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-700">Due soon</span>
          ) : null}
        </div>
      </div>

      <dl className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-slate-200 bg-slate-200 sm:grid-cols-4">
        {reportItems.map((item) => (
          <div key={item.label} className="bg-white p-4">
            <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">{item.label}</dt>
            <dd className="mt-1 text-sm text-slate-800">{item.value}</dd>
          </div>
        ))}
      </dl>

      <section className="mt-6">
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">Conversation</h2>
        <div className="space-y-3">
          {request.messages.map((m) => {
            const fromGuest = m.author === "GUEST";
            if (m.internal) {
              return (
                <div key={m.id} className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-sm">
                  <p className="text-amber-900">{m.body}</p>
                  <p className="mt-1 text-[11px] text-amber-700">
                    Internal note · {m.authorName} · {formatDateTime(m.createdAt)}
                  </p>
                </div>
              );
            }
            return (
              <div key={m.id} className={fromGuest ? "flex justify-start" : "flex justify-end"}>
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm ${
                    fromGuest ? "border border-slate-200 bg-white text-slate-800" : "bg-brand text-white"
                  }`}
                >
                  <p>{m.body}</p>
                  <p className={`mt-1 text-[11px] ${fromGuest ? "text-slate-400" : "text-white/70"}`}>
                    {m.authorName}{fromGuest ? " (guest)" : ""} · {formatDateTime(m.createdAt)}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <StaffRequestPanel
        requestId={request.id}
        status={request.status}
        priority={request.priority}
      />

      {staffCanAssign ? (
        <AssignmentPanel
          assignUrl={`/api/staff/requests/${request.id}/assign`}
          staffOptions={staffOptions}
          assignedToStaffId={request.assignedToStaffId}
          assignedDepartment={request.assignedDepartment}
          dueAtValue={request.dueAt ? toDatetimeLocalValue(request.dueAt) : ""}
        />
      ) : null}
    </main>
  );
}
