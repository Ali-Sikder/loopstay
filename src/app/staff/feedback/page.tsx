import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getStaffSession, canViewFeedback } from "@/lib/staff-session";
import { CATEGORY_LABEL, FEEDBACK_STATUS_LABEL, FEEDBACK_STATUS_BADGE, needsAttention, ratingStars } from "@/lib/feedback";
import { formatDateTime } from "@/lib/requests";
import { isFeedbackOpen, isOverdue, isDueSoon } from "@/lib/tasks";

type Row = {
  id: string;
  rating: number;
  category: string;
  status: string;
  guestName: string;
  roomNumber: string;
  updatedAt: Date;
  assignedToName: string | null;
  overdue: boolean;
  dueSoon: boolean;
};

function FeedbackList({ rows, empty }: { rows: Row[]; empty: string }) {
  if (rows.length === 0) {
    return <p className="rounded-xl border border-dashed border-slate-200 bg-white p-4 text-sm text-slate-400">{empty}</p>;
  }
  return (
    <ul className="space-y-2">
      {rows.map((f) => (
        <li key={f.id}>
          <Link
            href={`/staff/feedback/${f.id}`}
            className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 transition hover:border-slate-300 hover:shadow-sm"
          >
            <div>
              <div className="flex items-center gap-2">
                <span className="text-amber-500">{ratingStars(f.rating)}</span>
                <span className="font-medium">{CATEGORY_LABEL[f.category]}</span>
                {f.overdue ? (
                  <span className="rounded-full border border-red-200 bg-red-50 px-2 py-0.5 text-xs font-medium text-red-700">Overdue</span>
                ) : f.dueSoon ? (
                  <span className="rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-700">Due soon</span>
                ) : null}
              </div>
              <p className="mt-1 text-sm text-slate-500">
                Room {f.roomNumber} · {f.guestName} · {formatDateTime(f.updatedAt)}
                {f.assignedToName ? ` · Assigned: ${f.assignedToName}` : ""}
              </p>
            </div>
            <span className={`rounded-full border px-2.5 py-1 text-xs font-medium ${FEEDBACK_STATUS_BADGE[f.status]}`}>
              {FEEDBACK_STATUS_LABEL[f.status]}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default async function StaffFeedbackPage() {
  const session = await getStaffSession();
  if (!session) redirect("/staff/login");
  if (!canViewFeedback(session.role)) {
    return (
      <main className="mx-auto max-w-2xl px-6 py-16">
        <h1 className="text-xl font-semibold">Feedback</h1>
        <p className="mt-2 text-sm text-slate-600">Your role ({session.role}) does not have access to feedback.</p>
      </main>
    );
  }

  const feedback = await prisma.guestFeedback.findMany({
    where: { hotelId: session.hotelId },
    include: { guestProfile: true, stay: { include: { room: true } }, assignedToStaff: { select: { name: true } } },
    orderBy: { updatedAt: "desc" },
  });

  const rows: Row[] = feedback.map((f) => {
    const open = isFeedbackOpen(f.status);
    return {
      id: f.id,
      rating: f.rating,
      category: f.category,
      status: f.status,
      guestName: f.guestProfile.name,
      roomNumber: f.stay.room.number,
      updatedAt: f.updatedAt,
      assignedToName: f.assignedToStaff?.name ?? null,
      overdue: isOverdue(f.dueAt, open),
      dueSoon: isDueSoon(f.dueAt, open),
    };
  });

  const open = rows.filter((f) => needsAttention(f.status));
  const resolved = rows.filter((f) => !needsAttention(f.status));

  return (
    <main className="mx-auto max-w-2xl px-6 py-10">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold">Feedback</h1>
        <p className="text-sm text-slate-500">{session.name}</p>
      </div>

      <section className="mb-8">
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-amber-600">Needs attention ({open.length})</h2>
        <FeedbackList rows={open} empty="Nothing needs attention." />
      </section>

      <section>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">Resolved ({resolved.length})</h2>
        <FeedbackList rows={resolved} empty="Nothing resolved yet." />
      </section>
    </main>
  );
}
