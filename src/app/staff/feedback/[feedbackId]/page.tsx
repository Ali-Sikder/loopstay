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
import StaffFeedbackPanel from "./StaffFeedbackPanel";
import AssignmentPanel from "@/app/staff/AssignmentPanel";

export default async function StaffFeedbackDetail({
  params,
}: {
  params: { feedbackId: string };
}) {
  const session = await getStaffSession();
  if (!session) redirect("/staff/login");
  if (!canViewFeedback(session.role)) {
    return (
      <main className="mx-auto max-w-2xl px-6 py-16">
        <p className="text-sm text-slate-600">
          Your role ({session.role}) does not have access to feedback.
        </p>
      </main>
    );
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
    <main className="mx-auto max-w-2xl px-6 py-10">
      <Link href="/staff/feedback" className="text-sm text-brand hover:underline">
        ← Back to feedback
      </Link>

      <div className="mt-4 flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-amber-500">{ratingStars(feedback.rating)}</h1>
          <div className="mt-1 flex items-center gap-2">
            <Link href={`/staff/stays/${feedback.stayId}`} className="text-sm text-brand hover:underline">
              View stay
            </Link>
          </div>
        </div>
        <div className="flex flex-col items-end gap-1">
          <span className={`rounded-full border px-2.5 py-1 text-xs font-medium ${FEEDBACK_STATUS_BADGE[feedback.status]}`}>
            {FEEDBACK_STATUS_LABEL[feedback.status]}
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
        </div>
      </section>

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
    </main>
  );
}
