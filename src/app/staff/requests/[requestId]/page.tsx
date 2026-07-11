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
import PageHeader from "@/components/ui/PageHeader";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import StaffRequestPanel from "./StaffRequestPanel";
import AssignmentPanel from "@/app/staff/AssignmentPanel";

export default async function StaffRequestDetail(
  props: {
    params: Promise<{ requestId: string }>;
  }
) {
  const params = await props.params;
  const session = await getStaffSession();
  if (!session) redirect("/staff/login");
  if (!canViewRequests(session.role)) {
    return <div><p className="text-sm text-slate-600">Your role ({session.role}) does not have access to requests.</p></div>;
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
    return <div><p className="text-sm text-slate-600">This request is handled by another department.</p></div>;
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
    <div>
      <PageHeader
        title={TYPE_LABEL[request.type]}
        back={{ href: "/staff/requests", label: "Requests" }}
        action={
          <div className="flex flex-col items-end gap-1">
            <Badge tone={STATUS_BADGE[request.status]}>{STATUS_LABEL[request.status]}</Badge>
            {overdue ? <Badge tone="red">Overdue</Badge> : dueSoon ? <Badge tone="amber">Due soon</Badge> : null}
          </div>
        }
      />
      <div className="-mt-4 mb-6 flex items-center gap-2">
        <Badge tone={PRIORITY_BADGE[request.priority]}>{PRIORITY_LABEL[request.priority]}</Badge>
        <Link href={`/staff/stays/${request.stayId}`} className="text-sm text-brand hover:underline">View stay</Link>
      </div>

      <Card bodyClassName="p-0" className="mb-6">
        <dl className="grid grid-cols-2 gap-px overflow-hidden bg-slate-100 sm:grid-cols-4">
          {reportItems.map((item) => (
            <div key={item.label} className="bg-white p-4">
              <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">{item.label}</dt>
              <dd className="mt-1 text-sm text-slate-800">{item.value}</dd>
            </div>
          ))}
        </dl>
      </Card>

      <Card title="Conversation" className="mb-6">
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
          {request.messages.length === 0 ? <p className="text-sm text-slate-400">No messages yet.</p> : null}
        </div>
      </Card>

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
    </div>
  );
}
