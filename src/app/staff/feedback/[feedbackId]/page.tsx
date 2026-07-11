import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getStaffSession, canViewFeedback } from "@/lib/staff-session";
import {
  CATEGORY_LABEL,
  FEEDBACK_STATUS_LABEL,
  FEEDBACK_STATUS_BADGE,
  ratingStars,
} from "@/lib/feedback";
import { formatDateTime } from "@/lib/requests";
import {
  canAssign,
  isFeedbackOpen,
  isOverdue,
  isDueSoon,
  toDatetimeLocalValue,
  DEPARTMENT_LABEL,
} from "@/lib/tasks";
import PageHeader from "@/components/ui/PageHeader";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import StaffFeedbackPanel from "./StaffFeedbackPanel";
import AssignmentPanel from "@/app/staff/AssignmentPanel";

export default async function StaffFeedbackDetail(
  props: {
    params: Promise<{ feedbackId: string }>;
  }
) {
  const params = await props.params;
  const session = await getStaffSession();
  if (!session) redirect("/staff/login");
  if (!canViewFeedback(session.role)) {
    return <div><p className="text-sm text-slate-600">Your role ({session.role}) does not have access to feedback.</p></div>;
  }

  const feedback = await prisma.guestFeedback.findFirst({
    where: { id: params.feedbackId, hotelId: session.hotelId },
    include: {
      guestProfile: true,
      stay: { include: { room: true } },
      messages: { orderBy: { createdAt: "asc" } },
      assignedToStaff: { select: { id: true, name: true } },
    },
  });
  if (!feedback) notFound();

  const open = isFeedbackOpen(feedback.status);
  const overdue = isOverdue(feedback.dueAt, open);
  const dueSoon = isDueSoon(feedback.dueAt, open);
  const staffCanAssign = canAssign(session.role);
  const staffOptions = staffCanAssign
    ? (await prisma.staffUser.findMany({
        where: { hotelId: session.hotelId, role: { not: "CONTENT_ADMIN" } },
        select: { id: true, name: true, role: true },
        orderBy: { name: "asc" },
      }))
    : [];

  const reportItems = [
    { label: "Guest", value: feedback.guestProfile.name },
    { label: "Room", value: feedback.stay.room.number },
    { label: "Category", value: CATEGORY_LABEL[feedback.category] },
    { label: "Created", value: formatDateTime(feedback.createdAt) },
    { label: "Assigned to", value: feedback.assignedToStaff?.name ?? (feedback.assignedDepartment ? DEPARTMENT_LABEL[feedback.assignedDepartment] : "Unassigned") },
    { label: "Due", value: feedback.dueAt ? formatDateTime(feedback.dueAt) : "No due date" },
  ];

  return (
    <div>
      <PageHeader
        title={ratingStars(feedback.rating)}
        back={{ href: "/staff/feedback", label: "Feedback" }}
        action={
          <div className="flex flex-col items-end gap-1">
            <Badge tone={FEEDBACK_STATUS_BADGE[feedback.status]}>{FEEDBACK_STATUS_LABEL[feedback.status]}</Badge>
            {overdue ? <Badge tone="red">Overdue</Badge> : dueSoon ? <Badge tone="amber">Due soon</Badge> : null}
          </div>
        }
      />
      <div className="-mt-4 mb-6">
        <Link href={`/staff/stays/${feedback.stayId}`} className="text-sm text-brand hover:underline">View stay</Link>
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
          {feedback.messages.map((m) => {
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
          {feedback.messages.length === 0 ? <p className="text-sm text-slate-400">No messages yet.</p> : null}
        </div>
      </Card>

      <StaffFeedbackPanel feedbackId={feedback.id} status={feedback.status} />

      {staffCanAssign ? (
        <AssignmentPanel
          assignUrl={`/api/staff/feedback/${feedback.id}/assign`}
          staffOptions={staffOptions}
          assignedToStaffId={feedback.assignedToStaffId}
          assignedDepartment={feedback.assignedDepartment}
          dueAtValue={feedback.dueAt ? toDatetimeLocalValue(feedback.dueAt) : ""}
        />
      ) : null}
    </div>
  );
}
