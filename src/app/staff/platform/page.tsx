import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getStaffSession, canAccessPlatform } from "@/lib/staff-session";
import { HOTEL_STATUS_LABEL, HOTEL_STATUS_BADGE } from "@/lib/crm";
import { TICKET_OPEN_STATUSES } from "@/lib/tickets";
import { BILLING_QUERY_OPEN_STATUSES } from "@/lib/billing";

export default async function PlatformDashboardPage() {
  const session = await getStaffSession();
  if (!session) redirect("/staff/login");
  if (!canAccessPlatform(session.role)) redirect("/staff/dashboard");

  const now = new Date();

  const [hotelsByStatus, totalHotels, newTicketCount, urgentTicketCount, billingTicketCount, waitingForHotelCount, overdueNoteFollowUps, overdueQueryFollowUps] =
    await Promise.all([
      prisma.hotel.groupBy({ by: ["status"], _count: { _all: true } }),
      prisma.hotel.count(),
      prisma.supportTicket.count({ where: { status: "NEW" } }),
      prisma.supportTicket.count({ where: { priority: "URGENT", status: { in: TICKET_OPEN_STATUSES } } }),
      prisma.supportTicket.count({ where: { category: "BILLING", status: { in: TICKET_OPEN_STATUSES } } }),
      prisma.supportTicket.count({ where: { status: "WAITING_FOR_HOTEL" } }),
      prisma.hotelCrmNote.count({ where: { followUpAt: { lt: now } } }),
      prisma.billingQuery.count({ where: { followUpAt: { lt: now }, status: { in: BILLING_QUERY_OPEN_STATUSES } } }),
    ]);

  const overdueFollowUps = overdueNoteFollowUps + overdueQueryFollowUps;

  return (
    <main className="mx-auto max-w-3xl px-6 py-10">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold">Platform CRM</h1>
        <p className="text-sm text-slate-500">Loomstay's internal customer, billing, and support control centre.</p>
      </div>

      <div className="mb-8 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-slate-200 bg-slate-200 sm:grid-cols-4">
        <div className="bg-white p-4">
          <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">Hotels</dt>
          <dd className="mt-1 text-lg font-semibold text-slate-800">{totalHotels}</dd>
        </div>
        <div className="bg-white p-4">
          <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">New tickets</dt>
          <dd className="mt-1 text-lg font-semibold text-slate-800">{newTicketCount}</dd>
        </div>
        <div className="bg-white p-4">
          <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">Urgent tickets</dt>
          <dd className="mt-1 text-lg font-semibold text-slate-800">{urgentTicketCount}</dd>
        </div>
        <div className="bg-white p-4">
          <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">Billing tickets</dt>
          <dd className="mt-1 text-lg font-semibold text-slate-800">{billingTicketCount}</dd>
        </div>
        <div className="bg-white p-4">
          <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">Waiting for hotel</dt>
          <dd className="mt-1 text-lg font-semibold text-slate-800">{waitingForHotelCount}</dd>
        </div>
        <div className="bg-white p-4">
          <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">Overdue follow-ups</dt>
          <dd className="mt-1 text-lg font-semibold text-slate-800">{overdueFollowUps}</dd>
        </div>
      </div>

      <div className="mb-8 flex flex-wrap gap-3 text-sm">
        <Link href="/staff/platform/hotels" className="rounded-lg border border-slate-300 px-3 py-2 font-medium text-slate-600 hover:border-slate-400">Hotels</Link>
        <Link href="/staff/platform/tickets" className="rounded-lg border border-slate-300 px-3 py-2 font-medium text-slate-600 hover:border-slate-400">Support tickets</Link>
        <Link href="/staff/platform/billing" className="rounded-lg border border-slate-300 px-3 py-2 font-medium text-slate-600 hover:border-slate-400">Billing overview</Link>
        <Link href="/staff/platform/invoices" className="rounded-lg border border-slate-300 px-3 py-2 font-medium text-slate-600 hover:border-slate-400">Invoices</Link>
        <Link href="/staff/platform/billing-queries" className="rounded-lg border border-slate-300 px-3 py-2 font-medium text-slate-600 hover:border-slate-400">Billing queries</Link>
      </div>

      <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">Hotels by status</h2>
      <div className="flex flex-wrap gap-2">
        {hotelsByStatus.map((g) => (
          <span key={g.status ?? "none"}
            className={`inline-block rounded-full border px-3 py-1 text-sm font-medium ${g.status ? HOTEL_STATUS_BADGE[g.status] : "bg-slate-100 text-slate-500 border-slate-200"}`}>
            {g.status ? HOTEL_STATUS_LABEL[g.status] : "No status"} · {g._count._all}
          </span>
        ))}
      </div>
    </main>
  );
}
