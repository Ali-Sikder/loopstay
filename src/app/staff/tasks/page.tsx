import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getStaffSession, canViewRequests, canViewFeedback } from "@/lib/staff-session";
import { TYPE_LABEL, PRIORITY_LABEL, PRIORITY_BADGE, STATUS_LABEL, STATUS_BADGE, REQUEST_OPEN_STATUSES, formatDateTime } from "@/lib/requests";
import { CATEGORY_LABEL, FEEDBACK_STATUS_LABEL, FEEDBACK_STATUS_BADGE, NEEDS_ATTENTION_STATUSES, ratingStars } from "@/lib/feedback";
import { isRequestOpen, isFeedbackOpen, isOverdue, isDueSoon } from "@/lib/tasks";
import PageHeader from "@/components/ui/PageHeader";
import Badge from "@/components/ui/Badge";
import EmptyState from "@/components/ui/EmptyState";
import { CheckSquareIcon } from "@/components/ui/Icon";

export default async function MyTasksPage() {
  const session = await getStaffSession();
  if (!session) redirect("/staff/login");
  if (!canViewRequests(session.role) && !canViewFeedback(session.role)) {
    return (
      <div>
        <PageHeader title="My tasks" />
        <EmptyState title="No assignable tasks" description={`Your role (${session.role}) does not have any assignable tasks.`} />
      </div>
    );
  }

  const [requests, feedback] = await Promise.all([
    canViewRequests(session.role)
      ? prisma.guestRequest.findMany({
          where: { hotelId: session.hotelId, assignedToStaffId: session.id, status: { in: REQUEST_OPEN_STATUSES } },
          include: { guestProfile: true, stay: { include: { room: true } } },
          orderBy: [{ dueAt: "asc" }, { createdAt: "asc" }],
        })
      : [],
    canViewFeedback(session.role)
      ? prisma.guestFeedback.findMany({
          where: { hotelId: session.hotelId, assignedToStaffId: session.id, status: { in: NEEDS_ATTENTION_STATUSES } },
          include: { guestProfile: true, stay: { include: { room: true } } },
          orderBy: [{ dueAt: "asc" }, { createdAt: "asc" }],
        })
      : [],
  ]);

  return (
    <div>
      <PageHeader title="My tasks" description={`${session.name} · items assigned to you`} />

      <div className="space-y-8">
        {canViewRequests(session.role) ? (
          <section>
            <h2 className="mb-3 text-xs font-bold uppercase tracking-[0.12em] text-sky-700">Requests ({requests.length})</h2>
            {requests.length === 0 ? (
              <EmptyState icon={<CheckSquareIcon />} title="No requests assigned to you." />
            ) : (
              <ul className="space-y-2">
                {requests.map((r) => {
                  const open = isRequestOpen(r.status);
                  const overdue = isOverdue(r.dueAt, open);
                  const dueSoon = isDueSoon(r.dueAt, open);
                  return (
                    <li key={r.id}>
                      <Link href={`/staff/requests/${r.id}`} className="flex items-center justify-between rounded-2xl border border-mist bg-white p-4 shadow-card transition hover:-translate-y-0.5 hover:border-forest-300 hover:shadow-lift">
                        <div>
                          <div className="flex items-center gap-2">
                            <Badge tone={PRIORITY_BADGE[r.priority]}>{PRIORITY_LABEL[r.priority]}</Badge>
                            <span className="font-medium">{TYPE_LABEL[r.type]}</span>
                            {overdue ? <Badge tone="red">Overdue</Badge> : dueSoon ? <Badge tone="amber">Due soon</Badge> : null}
                          </div>
                          <p className="mt-1 text-sm text-slate-500">
                            Room {r.stay.room.number} · {r.guestProfile.name}
                            {r.dueAt ? ` · Due ${formatDateTime(r.dueAt)}` : ""}
                          </p>
                        </div>
                        <Badge tone={STATUS_BADGE[r.status]}>{STATUS_LABEL[r.status]}</Badge>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        ) : null}

        {canViewFeedback(session.role) ? (
          <section>
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-terracotta-600">Feedback ({feedback.length})</h2>
            {feedback.length === 0 ? (
              <EmptyState icon={<CheckSquareIcon />} title="No feedback assigned to you." />
            ) : (
              <ul className="space-y-2">
                {feedback.map((f) => {
                  const open = isFeedbackOpen(f.status);
                  const overdue = isOverdue(f.dueAt, open);
                  const dueSoon = isDueSoon(f.dueAt, open);
                  return (
                    <li key={f.id}>
                      <Link href={`/staff/feedback/${f.id}`} className="flex items-center justify-between rounded-2xl border border-mist bg-white p-4 shadow-card transition hover:-translate-y-0.5 hover:border-forest-300 hover:shadow-lift">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-amber-500">{ratingStars(f.rating)}</span>
                            <span className="font-medium">{CATEGORY_LABEL[f.category]}</span>
                            {overdue ? <Badge tone="red">Overdue</Badge> : dueSoon ? <Badge tone="amber">Due soon</Badge> : null}
                          </div>
                          <p className="mt-1 text-sm text-slate-500">
                            Room {f.stay.room.number} · {f.guestProfile.name}
                            {f.dueAt ? ` · Due ${formatDateTime(f.dueAt)}` : ""}
                          </p>
                        </div>
                        <Badge tone={FEEDBACK_STATUS_BADGE[f.status]}>{FEEDBACK_STATUS_LABEL[f.status]}</Badge>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        ) : null}
      </div>
    </div>
  );
}
