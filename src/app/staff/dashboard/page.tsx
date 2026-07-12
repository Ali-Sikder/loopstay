import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getStaffSession, canViewStays, canViewRequests, canViewFeedback, canViewOrders, visibleRequestTypes, visibleOrderDepartments } from "@/lib/staff-session";
import { getDueCheckouts, getOpenRequestsSnapshot, getFeedbackNeedsAttentionCount, getMyTaskSummary, getHotelOverdueCount, getOpenOrderCount, formatAge } from "@/lib/dashboard";
import { formatDate } from "@/lib/stays";
import { TYPE_LABEL, PRIORITY_LABEL, PRIORITY_BADGE } from "@/lib/requests";
import { canAssign } from "@/lib/tasks";
import PageHeader from "@/components/ui/PageHeader";
import Card from "@/components/ui/Card";
import StatCard from "@/components/ui/StatCard";
import Badge from "@/components/ui/Badge";
import EmptyState from "@/components/ui/EmptyState";
import { BedIcon, InboxIcon, StarIcon, ShoppingBagIcon, CheckSquareIcon } from "@/components/ui/Icon";

export default async function StaffDashboardPage() {
  const session = await getStaffSession();
  if (!session) redirect("/staff/login");

  const showStays = canViewStays(session.role);
  const showRequests = canViewRequests(session.role);
  const showFeedback = canViewFeedback(session.role);
  if (!showStays && !showRequests && !showFeedback) {
    return (
      <div>
        <PageHeader title="Dashboard" eyebrow="Today at your hotel" />
        <EmptyState title="No dashboard access" description={`Your role (${session.role}) does not have access to any dashboard data.`} />
      </div>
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

  const scopeDescription = allowedTypes ? allowedTypes.map((t) => TYPE_LABEL[t] ?? t).join(", ") : "All departments";

  // Everything below is computed from real hotel data — no invented metrics.
  return (
    <div>
      <PageHeader
        eyebrow="Today at your hotel"
        title={`Welcome back, ${session.name.split(" ")[0]}`}
        description={scopeDescription}
      />

      {/* What needs attention first */}
      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {requests ? (
          <StatCard label="Open requests" value={requests.total} tone={requests.total > 0 ? "terracotta" : "default"} icon={<InboxIcon />} href="/staff/requests" />
        ) : null}
        {myTasks ? (
          <StatCard label="Overdue (mine)" value={myTasks.overdueCount} tone={myTasks.overdueCount > 0 ? "red" : "default"} icon={<CheckSquareIcon />} href="/staff/tasks" />
        ) : null}
        {stays ? (
          <StatCard label="Checkouts due today" value={stays.due.length} tone={stays.due.length > 0 ? "amber" : "default"} icon={<BedIcon />} href="/staff/stays" />
        ) : null}
        {feedbackNeedsAttention !== null ? (
          <StatCard label="Feedback to answer" value={feedbackNeedsAttention} tone={feedbackNeedsAttention > 0 ? "terracotta" : "default"} icon={<StarIcon />} href="/staff/feedback" />
        ) : null}
        {openOrderCount !== null ? (
          <StatCard label="Active orders" value={openOrderCount} tone={openOrderCount > 0 ? "sky" : "default"} icon={<ShoppingBagIcon />} href="/staff/orders" />
        ) : null}
        {myTasks ? (
          <StatCard label="Due soon (mine)" value={myTasks.dueSoonCount} tone={myTasks.dueSoonCount > 0 ? "amber" : "default"} icon={<CheckSquareIcon />} href="/staff/tasks" />
        ) : null}
        {hotelOverdueCount !== null ? (
          <StatCard label="Overdue (hotel-wide)" value={hotelOverdueCount} tone={hotelOverdueCount > 0 ? "red" : "default"} icon={<CheckSquareIcon />} href="/staff/tasks" />
        ) : null}
        {stays ? (
          <StatCard label="In-house guests" value={stays.inHouseCount} tone="emerald" icon={<BedIcon />} href="/staff/stays" />
        ) : null}
      </div>

      <div className="space-y-6">
        {requests ? (
          <Card title="Guest requests" description="Open requests across your department scope" bodyClassName="p-5">
            <div className="mb-3 flex flex-wrap gap-2">
              {(["URGENT", "NORMAL", "LOW"] as const).map((p) => (
                <Badge key={p} tone={PRIORITY_BADGE[p]}>{PRIORITY_LABEL[p]}: {requests.byPriority[p] ?? 0}</Badge>
              ))}
              <Badge tone="navy">Awaiting reply: {requests.awaitingReplyCount}</Badge>
            </div>
            {requests.oldestOpenAt ? (
              <p className="text-sm text-slate-500">Oldest open request: {formatAge(requests.oldestOpenAt)} old.</p>
            ) : (
              <p className="text-sm text-slate-500">No open requests — all caught up.</p>
            )}
          </Card>
        ) : null}

        {stays && stays.due.length > 0 ? (
          <Card title="Checkouts due today" description="Guests due to leave" bodyClassName="p-5">
            <ul className="space-y-2">
              {stays.due.map((s) => (
                <li key={s.id} className="flex items-center justify-between rounded-xl border border-mist px-3 py-2.5 text-sm">
                  <span className="font-semibold text-ink">{s.guestName}</span>
                  <span className="text-slate-500">Room {s.roomNumber} · out {formatDate(s.checkOutAt)}</span>
                </li>
              ))}
            </ul>
          </Card>
        ) : null}
      </div>
    </div>
  );
}
