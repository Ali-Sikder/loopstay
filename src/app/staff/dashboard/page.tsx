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
        <PageHeader title="Dashboard" />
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

  return (
    <div>
      <PageHeader title="Dashboard" description={`Welcome back, ${session.name} · ${scopeDescription}`} />

      <div className="space-y-6">
        {stays ? (
          <Card title="Stays" description="Today's check-outs and in-house guests" bodyClassName="p-5">
            <div className="mb-4 grid grid-cols-2 gap-3">
              <StatCard label="Due checkouts today" value={stays.due.length} tone="amber" icon={<BedIcon />} />
              <StatCard label="In-house" value={stays.inHouseCount} tone="emerald" icon={<BedIcon />} />
            </div>
            {stays.due.length > 0 ? (
              <ul className="space-y-2">
                {stays.due.map((s) => (
                  <li key={s.id} className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-sm">
                    <span className="font-medium text-slate-800">{s.guestName}</span>
                    <span className="text-slate-500">Room {s.roomNumber} · out {formatDate(s.checkOutAt)}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-slate-400">No checkouts due today.</p>
            )}
          </Card>
        ) : null}

        {requests ? (
          <Card title="Guest requests" description="Open requests across your department scope" bodyClassName="p-5">
            <div className="mb-4 grid grid-cols-2 gap-3">
              <StatCard label="Open requests" value={requests.total} icon={<InboxIcon />} />
              <StatCard label="Awaiting staff reply" value={requests.awaitingReplyCount} tone="sky" icon={<InboxIcon />} />
            </div>
            <div className="mb-3 flex flex-wrap gap-2">
              {(["URGENT", "NORMAL", "LOW"] as const).map((p) => (
                <Badge key={p} tone={PRIORITY_BADGE[p]}>{PRIORITY_LABEL[p]}: {requests.byPriority[p] ?? 0}</Badge>
              ))}
            </div>
            {requests.oldestOpenAt ? (
              <p className="text-sm text-slate-500">Oldest open request: {formatAge(requests.oldestOpenAt)} old.</p>
            ) : (
              <p className="text-sm text-slate-400">No open requests.</p>
            )}
          </Card>
        ) : null}

        {feedbackNeedsAttention !== null ? (
          <Card title="Feedback" description="Guest feedback that needs a response" bodyClassName="p-5">
            <StatCard label="Needs attention" value={feedbackNeedsAttention} tone="red" icon={<StarIcon />} />
          </Card>
        ) : null}

        {openOrderCount !== null ? (
          <Card title="Orders" description="Room service, minibar & amenity orders" bodyClassName="p-5">
            <StatCard label="Open orders" value={openOrderCount} tone="emerald" icon={<ShoppingBagIcon />} />
          </Card>
        ) : null}

        {myTasks ? (
          <Card title="My tasks" description="Requests and feedback assigned to you" bodyClassName="p-5">
            <div className="grid grid-cols-3 gap-3">
              <StatCard label="Assigned to me" value={myTasks.assignedCount} icon={<CheckSquareIcon />} />
              <StatCard label="Overdue" value={myTasks.overdueCount} tone="red" icon={<CheckSquareIcon />} />
              <StatCard label="Due soon" value={myTasks.dueSoonCount} tone="amber" icon={<CheckSquareIcon />} />
            </div>
          </Card>
        ) : null}

        {hotelOverdueCount !== null ? (
          <Card title="Hotel-wide overdue" description="Overdue tasks across all staff" bodyClassName="p-5">
            <StatCard label="Overdue across all staff" value={hotelOverdueCount} tone="red" icon={<CheckSquareIcon />} />
          </Card>
        ) : null}
      </div>
    </div>
  );
}
