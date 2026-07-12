import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getStaffSession, canViewFeedback } from "@/lib/staff-session";
import { CATEGORY_LABEL, FEEDBACK_STATUS_LABEL, FEEDBACK_STATUS_BADGE, needsAttention, ratingStars } from "@/lib/feedback";
import { formatDateTime } from "@/lib/requests";
import { isFeedbackOpen, isOverdue, isDueSoon } from "@/lib/tasks";
import PageHeader from "@/components/ui/PageHeader";
import Badge from "@/components/ui/Badge";
import EmptyState from "@/components/ui/EmptyState";
import { StarIcon } from "@/components/ui/Icon";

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
    return <EmptyState icon={<StarIcon />} title={empty} />;
  }
  return (
    <ul className="space-y-2">
      {rows.map((f) => (
        <li key={f.id}>
          <Link
            href={`/staff/feedback/${f.id}`}
            className="flex items-center justify-between rounded-2xl border border-mist bg-white p-4 shadow-card transition hover:-translate-y-0.5 hover:border-forest-300 hover:shadow-lift"
          >
            <div>
              <div className="flex items-center gap-2">
                <span className="text-amber-500">{ratingStars(f.rating)}</span>
                <span className="font-medium">{CATEGORY_LABEL[f.category]}</span>
                {f.overdue ? (
                  <Badge tone="red">Overdue</Badge>
                ) : f.dueSoon ? (
                  <Badge tone="amber">Due soon</Badge>
                ) : null}
              </div>
              <p className="mt-1 text-sm text-slate-500">
                Room {f.roomNumber} · {f.guestName} · {formatDateTime(f.updatedAt)}
                {f.assignedToName ? ` · Assigned: ${f.assignedToName}` : ""}
              </p>
            </div>
            <Badge tone={FEEDBACK_STATUS_BADGE[f.status]}>{FEEDBACK_STATUS_LABEL[f.status]}</Badge>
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
      <div>
        <PageHeader title="Feedback" />
        <EmptyState title="No access" description={`Your role (${session.role}) does not have access to feedback.`} />
      </div>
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
    <div>
      <PageHeader title="Feedback" description={session.name} />

      <div className="space-y-8">
        <section>
          <h2 className="mb-3 text-xs font-bold uppercase tracking-[0.12em] text-terracotta-600">Needs attention ({open.length})</h2>
          <FeedbackList rows={open} empty="Nothing needs attention." />
        </section>

        <section>
          <h2 className="mb-3 text-xs font-bold uppercase tracking-[0.12em] text-slate-500">Resolved ({resolved.length})</h2>
          <FeedbackList rows={resolved} empty="Nothing resolved yet." />
        </section>
      </div>
    </div>
  );
}
