import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getStaffSession, canAccessPlatform } from "@/lib/staff-session";
import { HOTEL_STATUS_LABEL, HOTEL_STATUS_BADGE } from "@/lib/crm";
import { TICKET_OPEN_STATUSES } from "@/lib/tickets";
import { BILLING_QUERY_OPEN_STATUSES } from "@/lib/billing";
import PageHeader from "@/components/ui/PageHeader";
import Card from "@/components/ui/Card";
import StatCard from "@/components/ui/StatCard";
import Badge from "@/components/ui/Badge";
import { buttonClasses } from "@/components/ui/Button";
import { BuildingIcon, InboxIcon, LifeBuoyIcon } from "@/components/ui/Icon";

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
    <div>
      <PageHeader
        eyebrow="Platform Admin"
        title="Platform CRM"
        description="Loomstay's internal customer, billing, and support control centre."
      />

      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <StatCard label="Hotels" value={totalHotels} icon={<BuildingIcon />} />
        <StatCard label="New tickets" value={newTicketCount} icon={<LifeBuoyIcon />} />
        <StatCard label="Urgent tickets" value={urgentTicketCount} tone="red" icon={<LifeBuoyIcon />} />
        <StatCard label="Billing tickets" value={billingTicketCount} tone="amber" icon={<LifeBuoyIcon />} />
        <StatCard label="Waiting for hotel" value={waitingForHotelCount} tone="sky" icon={<InboxIcon />} />
        <StatCard label="Overdue follow-ups" value={overdueFollowUps} tone="red" icon={<InboxIcon />} />
      </div>

      <div className="mb-6 flex flex-wrap gap-2">
        <Link href="/staff/platform/hotels" className={buttonClasses("secondary", "sm")}>Hotels</Link>
        <Link href="/staff/platform/tickets" className={buttonClasses("secondary", "sm")}>Support tickets</Link>
        <Link href="/staff/platform/billing" className={buttonClasses("secondary", "sm")}>Billing overview</Link>
        <Link href="/staff/platform/invoices" className={buttonClasses("secondary", "sm")}>Invoices</Link>
        <Link href="/staff/platform/billing-queries" className={buttonClasses("secondary", "sm")}>Billing queries</Link>
      </div>

      <Card title="Hotels by status">
        <div className="flex flex-wrap gap-2">
          {hotelsByStatus.map((g) => (
            <Badge key={g.status ?? "none"} tone={g.status ? HOTEL_STATUS_BADGE[g.status] : "slate"} className="px-3 py-1 text-sm">
              {g.status ? HOTEL_STATUS_LABEL[g.status] : "No status"} · {g._count._all}
            </Badge>
          ))}
        </div>
      </Card>
    </div>
  );
}
