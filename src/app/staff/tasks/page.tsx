import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getStaffSession, canViewRequests, canViewFeedback } from "@/lib/staff-session";
import { TYPE_LABEL, PRIORITY_LABEL, PRIORITY_BADGE, STATUS_LABEL, STATUS_BADGE, REQUEST_OPEN_STATUSES, formatDateTime } from "@/lib/requests";
import { CATEGORY_LABEL, FEEDBACK_STATUS_LABEL, FEEDBACK_STATUS_BADGE, NEEDS_ATTENTION_STATUSES, ratingStars } from "@/lib/feedback";
import { isRequestOpen, isFeedbackOpen, isOverdue, isDueSoon } from "@/lib/tasks";

export default async function MyTasksPage() {
  const session = await getStaffSession();
  if (!session) redirect("/staff/login");
  if (!canViewRequests(session.role) && !canViewFeedback(session.role)) {
    return (
      <main className="mx-auto max-w-2xl px-6 py-16">
        <h1 className="text-xl font-semibold">My tasks</h1>
        <p className="mt-2 text-sm text-slate-600">Your role ({session.role}) does not have any assignable tasks.</p>
      </main>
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
    <main className="mx-auto max-w-2xl px-6 py-10">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold">My tasks</h1>
        <p className="text-sm text-slate-500">{session.name} · items assigned to you</p>
      </div>

      {canViewRequests(session.role) ? (
        <section className="mb-8">
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-sky-600">Requests ({requests.length})</h2>
          {requests.length === 0 ? (
            <p className="rounded-xl border border-dashed border-slate-200 bg-white p-4 text-sm text-slate-400">No requests assigned to you.</p>
          ) : (
            <ul className="space-y-2">
              {requests.map((r) => {
                const open = isRequestOpen(r.status);
                const overdue = isOverdue(r.dueAt, open);
                const dueSoon = isDueSoon(r.dueAt, open);
                return (
                  <li key={r.id}>
                    <Link href={`/staff/requests/${r.id}`} className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 transition hover:border-slate-300 hover:shadow-sm">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className={`rounded-full border px-2 py-0.5 text-xs font-medium ${PRIORITY_BADGE[r.priority]}`}>{PRIORITY_LABEL[r.priority]}</span>
                          <span className="font-medium">{TYPE_LABEL[r.type]}</span>
                          {overdue ? (
                            <span className="rounded-full border border-red-200 bg-red-50 px-2 py-0.5 text-xs font-medium text-red-700">Overdue</span>
                          ) : dueSoon ? (
                            <span className="rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-700">Due soon</span>
                          ) : null}
                        </div>
                        <p className="mt-1 text-sm text-slate-500">
                          Room {r.stay.room.number} · {r.guestProfile.name}
                          {r.dueAt ? ` · Due ${formatDateTime(r.dueAt)}` : ""}
                        </p>
                      </div>
                      <span className={`rounded-full border px-2.5 py-1 text-xs font-medium ${STATUS_BADGE[r.status]}`}>{STATUS_LABEL[r.status]}</span>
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
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-rose-600">Feedback ({feedback.length})</h2>
          {feedback.length === 0 ? (
            <p className="rounded-xl border border-dashed border-slate-200 bg-white p-4 text-sm text-slate-400">No feedback assigned to you.</p>
          ) : (
            <ul className="space-y-2">
              {feedback.map((f) => {
                const open = isFeedbackOpen(f.status);
                const overdue = isOverdue(f.dueAt, open);
                const dueSoon = isDueSoon(f.dueAt, open);
                return (
                  <li key={f.id}>
                    <Link href={`/staff/feedback/${f.id}`} className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 transition hover:border-slate-300 hover:shadow-sm">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-amber-500">{ratingStars(f.rating)}</span>
                          <span className="font-medium">{CATEGORY_LABEL[f.category]}</span>
                          {overdue ? (
                            <span className="rounded-full border border-red-200 bg-red-50 px-2 py-0.5 text-xs font-medium text-red-700">Overdue</span>
                          ) : dueSoon ? (
                            <span className="rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-700">Due soon</span>
                          ) : null}
                        </div>
                        <p className="mt-1 text-sm text-slate-500">
                          Room {f.stay.room.number} · {f.guestProfile.name}
                          {f.dueAt ? ` · Due ${formatDateTime(f.dueAt)}` : ""}
                        </p>
                      </div>
                      <span className={`rounded-full border px-2.5 py-1 text-xs font-medium ${FEEDBACK_STATUS_BADGE[f.status]}`}>{FEEDBACK_STATUS_LABEL[f.status]}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      ) : null}
    </main>
  );
}
