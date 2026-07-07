import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getStaffSession, canViewStays, canViewRequests, canViewFeedback, canViewOrders, visibleRequestTypes, visibleOrderDepartments } from "@/lib/staff-session";
import { getDueCheckouts, getOpenRequestsSnapshot, getFeedbackNeedsAttentionCount, getMyTaskSummary, getHotelOverdueCount, getOpenOrderCount, formatAge } from "@/lib/dashboard";
import { formatDate } from "@/lib/stays";
import { TYPE_LABEL, PRIORITY_LABEL, PRIORITY_BADGE } from "@/lib/requests";
import { canAssign } from "@/lib/tasks";

function Tile({ label, value, tone }: { label: string; value: string | number; tone?: string }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <p className="text-2xl font-semibold text-slate-900">{value}</p>
      <p className={`text-sm ${tone ?? "text-slate-500"}`}>{label}</p>
    </div>
  );
}

export default async function StaffDashboardPage() {
  const session = await getStaffSession();
  if (!session) redirect("/staff/login");

  const showStays = canViewStays(session.role);
  const showRequests = canViewRequests(session.role);
  const showFeedback = canViewFeedback(session.role);
  if (!showStays && !showRequests && !showFeedback) {
    return (
      <main className="mx-auto max-w-2xl px-6 py-16">
        <h1 className="text-xl font-semibold">Dashboard</h1>
        <p className="mt-2 text-sm text-slate-600">Your role ({session.role}) does not have access to any dashboard data.</p>
      </main>
    );
  }

  const showTasks = showRequests || showFeedback;
  const showHotelOverdue = canAssign(session.role);
  const allowedTypes = visibleRequestTypes(session.role);
  const hotel = await prisma.hotel.findUnique({ where: { id: session.hotelId }, select: { featureGuestOrderingEnabled: true } });
  const showOrders = canViewOrders(session.role) && !!hotel?.featureGuestOrderingEnabled;
  const allowedDepartments = visibleOrderDepartments(session.role);
  const [stays, requests, feedbackNeedsAttention, myTasks, hotelOverdueCount, openOrderCount] = await Promise.all([
    showStays ? getDueCheckouts(session.hotelId) : null,
    showRequests ? getOpenRequestsSnapshot(session.hotelId, allowedTypes) : null,
    showFeedback ? getFeedbackNeedsAttentionCount(session.hotelId) : null,
    showTasks ? getMyTaskSummary(session.hotelId, session.id) : null,
    showHotelOverdue ? getHotelOverdueCount(session.hotelId) : null,
    showOrders ? getOpenOrderCount(session.hotelId, allowedDepartments) : null,
  ]);

  return (
    <main className="mx-auto max-w-2xl px-6 py-10">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold">Dashboard</h1>
        <p className="text-sm text-slate-500">
          {session.name}
          {allowedTypes ? ` · ${allowedTypes.map((t) => TYPE_LABEL[t] ?? t).join(", ")}` : " · all departments"}
        </p>
      </div>

      {stays ? (
        <section className="mb-8">
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-amber-600">Stays</h2>
          <div className="mb-4 grid grid-cols-2 gap-3">
            <Tile label="Due checkouts today" value={stays.due.length} tone="text-amber-600" />
            <Tile label="In-house" value={stays.inHouseCount} tone="text-emerald-600" />
          </div>
          {stays.due.length > 0 ? (
            <ul className="space-y-2">
              {stays.due.map((s) => (
                <li key={s.id} className="rounded-xl border border-slate-200 bg-white p-3 text-sm">
                  <span className="font-medium">{s.guestName}</span> · Room {s.roomNumber} · out {formatDate(s.checkOutAt)}
                </li>
              ))}
            </ul>
          ) : (
            <p className="rounded-xl border border-dashed border-slate-200 bg-white p-4 text-sm text-slate-400">No checkouts due today.</p>
          )}
        </section>
      ) : null}

      {requests ? (
        <section>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-sky-600">Requests</h2>
          <div className="mb-4 grid grid-cols-2 gap-3">
            <Tile label="Open requests" value={requests.total} />
            <Tile label="Awaiting staff reply" value={requests.awaitingReplyCount} tone="text-sky-600" />
          </div>
          <div className="mb-4 flex flex-wrap gap-2">
            {(["URGENT", "NORMAL", "LOW"] as const).map((p) => (
              <span key={p} className={`rounded-full border px-2.5 py-1 text-xs font-medium ${PRIORITY_BADGE[p]}`}>
                {PRIORITY_LABEL[p]}: {requests.byPriority[p] ?? 0}
              </span>
            ))}
          </div>
          {requests.oldestOpenAt ? (
            <p className="text-sm text-slate-500">Oldest open request: {formatAge(requests.oldestOpenAt)} old.</p>
          ) : (
            <p className="text-sm text-slate-400">No open requests.</p>
          )}
        </section>
      ) : null}

      {feedbackNeedsAttention !== null ? (
        <section className="mt-8">
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-rose-600">Feedback</h2>
          <Tile label="Needs attention" value={feedbackNeedsAttention} tone="text-rose-600" />
        </section>
      ) : null}

      {openOrderCount !== null ? (
        <section className="mt-8">
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-emerald-600">Orders</h2>
          <Tile label="Open orders" value={openOrderCount} tone="text-emerald-600" />
        </section>
      ) : null}

      {myTasks ? (
        <section className="mt-8">
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-600">My tasks</h2>
          <div className="grid grid-cols-3 gap-3">
            <Tile label="Assigned to me" value={myTasks.assignedCount} />
            <Tile label="Overdue" value={myTasks.overdueCount} tone="text-red-600" />
            <Tile label="Due soon" value={myTasks.dueSoonCount} tone="text-amber-600" />
          </div>
        </section>
      ) : null}

      {hotelOverdueCount !== null ? (
        <section className="mt-8">
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-red-600">Hotel-wide overdue tasks</h2>
          <Tile label="Overdue across all staff" value={hotelOverdueCount} tone="text-red-600" />
        </section>
      ) : null}
    </main>
  );
}
