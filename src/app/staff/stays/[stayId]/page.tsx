import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getStaffSession, canViewStays } from "@/lib/staff-session";
import { stayAccess, ACCESS_BADGE, ACCESS_LABEL, formatDate } from "@/lib/stays";
import { TYPE_LABEL, STATUS_LABEL, STATUS_BADGE, PRIORITY_BADGE, PRIORITY_LABEL } from "@/lib/requests";
import { CATEGORY_LABEL, FEEDBACK_STATUS_LABEL, FEEDBACK_STATUS_BADGE, ratingStars } from "@/lib/feedback";
import { ORDER_STATUS_LABEL, ORDER_STATUS_BADGE } from "@/lib/orders";
import { formatCurrency } from "@/lib/billing";
import PageHeader from "@/components/ui/PageHeader";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import CheckoutButton from "./CheckoutButton";

const ACTIVITY_LABEL: Record<string, string> = {
  CHECK_IN: "Checked in", CHECKOUT_MANUAL: "Manual checkout", CHECKOUT_AUTO: "Automatic checkout",
  ACCESS_REVOKED: "Access revoked", REQUEST_CREATED: "Request created", REQUEST_REPLY: "Staff replied",
  REQUEST_STATUS: "Request status changed", REQUEST_COMPLETED: "Request completed", NOTE: "Note",
  FEEDBACK_SUBMITTED: "Feedback submitted", FEEDBACK_REPLY: "Staff replied to feedback",
  FEEDBACK_STATUS: "Feedback status changed",
  REQUEST_ASSIGNED: "Request assignment updated", FEEDBACK_ASSIGNED: "Feedback assignment updated",
  ORDER_CREATED: "Order placed", ORDER_STATUS: "Order status changed",
  ORDER_REPLY: "Staff replied to an order", ORDER_COMPLETED: "Order completed",
};

export default async function StayDetailPage(props: { params: Promise<{ stayId: string }> }) {
  const params = await props.params;
  const session = await getStaffSession();
  if (!session) redirect("/staff/login");
  if (!canViewStays(session.role)) return (
    <div><p className="text-sm text-slate-600">Your role ({session.role}) does not have access to stays.</p></div>
  );

  const stay = await prisma.stay.findFirst({
    where: { id: params.stayId, hotelId: session.hotelId },
    include: {
      guestProfile: true, room: true,
      activities: { orderBy: { createdAt: "desc" } },
      requests: { orderBy: { createdAt: "desc" } },
      feedback: { orderBy: { createdAt: "desc" } },
      orders: { orderBy: { createdAt: "desc" } },
    },
  });
  if (!stay) notFound();

  const access = stayAccess(stay.status, stay.checkOutAt);
  const isPast = access === "CHECKED_OUT";
  const returning = stay.guestProfile.totalStays > 1;

  const reportItems = [
    { label: "Guest", value: stay.guestProfile.name },
    { label: "Room", value: stay.room.number },
    { label: "Check-in", value: formatDate(stay.checkInAt) },
    { label: "Scheduled checkout", value: formatDate(stay.checkOutAt) },
    { label: "Actual checkout", value: formatDate(stay.checkedOutAt) },
    { label: "Access status", value: ACCESS_LABEL[access] },
    { label: "Total stays", value: String(stay.guestProfile.totalStays) },
    { label: "Requests", value: String(stay.requests.length) },
    { label: "Feedback", value: String(stay.feedback.length) },
    { label: "Orders", value: String(stay.orders.length) },
  ];

  return (
    <div>
      <PageHeader
        title={stay.guestProfile.name}
        description={`Room ${stay.room.number}${returning ? " · Returning guest" : ""}`}
        back={{ href: "/staff/stays", label: "Stays" }}
        action={<Badge tone={ACCESS_BADGE[access]}>{ACCESS_LABEL[access]}</Badge>}
      />

      <div className="space-y-6">
        <Card title={isPast ? "Previous guest report" : "Stay report"} bodyClassName="p-0">
          <dl className="grid grid-cols-2 gap-px overflow-hidden bg-slate-100 sm:grid-cols-3">
            {reportItems.map((item) => (
              <div key={item.label} className="bg-white p-4">
                <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">{item.label}</dt>
                <dd className="mt-1 text-sm text-slate-800">{item.value}</dd>
              </div>
            ))}
          </dl>
        </Card>

        <Card title={`Requests (${stay.requests.length})`}>
          {stay.requests.length === 0 ? (
            <p className="text-sm text-slate-400">No requests for this stay.</p>
          ) : (
            <ul className="space-y-2">
              {stay.requests.map((r) => (
                <li key={r.id}>
                  <Link href={`/staff/requests/${r.id}`} className="flex items-center justify-between rounded-xl border border-slate-200 p-3 transition hover:border-forest-300 hover:shadow-lift">
                    <div className="flex items-center gap-2">
                      <Badge tone={PRIORITY_BADGE[r.priority]}>{PRIORITY_LABEL[r.priority]}</Badge>
                      <span className="text-sm font-medium">{TYPE_LABEL[r.type]}</span>
                      <span className="text-xs text-slate-400">{formatDate(r.createdAt)}</span>
                    </div>
                    <Badge tone={STATUS_BADGE[r.status]}>{STATUS_LABEL[r.status]}</Badge>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title={`Feedback (${stay.feedback.length})`}>
          {stay.feedback.length === 0 ? (
            <p className="text-sm text-slate-400">No feedback for this stay.</p>
          ) : (
            <ul className="space-y-2">
              {stay.feedback.map((f) => (
                <li key={f.id}>
                  <Link href={`/staff/feedback/${f.id}`} className="flex items-center justify-between rounded-xl border border-slate-200 p-3 transition hover:border-forest-300 hover:shadow-lift">
                    <div className="flex items-center gap-2">
                      <span className="text-amber-500">{ratingStars(f.rating)}</span>
                      <span className="text-sm font-medium">{CATEGORY_LABEL[f.category]}</span>
                      <span className="text-xs text-slate-400">{formatDate(f.createdAt)}</span>
                    </div>
                    <Badge tone={FEEDBACK_STATUS_BADGE[f.status]}>{FEEDBACK_STATUS_LABEL[f.status]}</Badge>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title={`Orders (${stay.orders.length})`}>
          {stay.orders.length === 0 ? (
            <p className="text-sm text-slate-400">No orders for this stay.</p>
          ) : (
            <ul className="space-y-2">
              {stay.orders.map((o) => (
                <li key={o.id}>
                  <Link href={`/staff/orders/${o.id}`} className="flex items-center justify-between rounded-xl border border-slate-200 p-3 transition hover:border-forest-300 hover:shadow-lift">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium">{formatCurrency(o.totalAmount, o.currency)}</span>
                      <span className="text-xs text-slate-400">{formatDate(o.createdAt)}</span>
                    </div>
                    <Badge tone={ORDER_STATUS_BADGE[o.status]}>{ORDER_STATUS_LABEL[o.status]}</Badge>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title="Timeline">
          {stay.activities.length === 0 ? (
            <p className="text-sm text-slate-400">No activity recorded.</p>
          ) : (
            <ol className="relative space-y-4 border-l border-slate-200 pl-5">
              {stay.activities.map((a) => (
                <li key={a.id} className="relative">
                  <span className="absolute -left-[23px] top-1.5 h-2.5 w-2.5 rounded-full bg-brand" />
                  <p className="text-sm font-medium text-slate-800">{ACTIVITY_LABEL[a.type] ?? a.type}</p>
                  <p className="text-sm text-slate-600">{a.message}</p>
                  <p className="mt-0.5 text-xs text-slate-400">{formatDate(a.createdAt)}{a.actor ? ` · ${a.actor}` : ""}</p>
                </li>
              ))}
            </ol>
          )}
        </Card>

        {!isPast ? (
          <Card title="Check out this guest" description="Ends the stay immediately, revokes guest portal access, and marks the room vacant. This cannot be undone.">
            <CheckoutButton stayId={stay.id} />
          </Card>
        ) : (
          <p className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-500">This stay is checked out. Guest portal access has been revoked.</p>
        )}
      </div>
    </div>
  );
}
