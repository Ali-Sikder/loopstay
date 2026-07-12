import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getStaffSession } from "@/lib/staff-session";
import { TICKET_STATUS_LABEL, TICKET_STATUS_BADGE, TICKET_PRIORITY_LABEL } from "@/lib/tickets";
import PageHeader from "@/components/ui/PageHeader";
import Badge from "@/components/ui/Badge";
import EmptyState from "@/components/ui/EmptyState";
import { buttonClasses } from "@/components/ui/Button";
import { LifeBuoyIcon } from "@/components/ui/Icon";

export default async function StaffSupportPage() {
  const session = await getStaffSession();
  if (!session) redirect("/staff/login");

  const hotel = await prisma.hotel.findUnique({ where: { id: session.hotelId }, select: { featureSupportTicketsEnabled: true } });
  if (!hotel?.featureSupportTicketsEnabled) {
    return (
      <div>
        <PageHeader title="Support" />
        <EmptyState title="Support not enabled" description="Support tickets are not enabled for your hotel." />
      </div>
    );
  }

  const tickets = await prisma.supportTicket.findMany({
    where: { hotelId: session.hotelId },
    orderBy: { updatedAt: "desc" },
  });

  return (
    <div>
      <PageHeader
        title="Support"
        description="Your hotel's support tickets to the Loomstay team."
        action={<Link href="/staff/support/new" className={buttonClasses("primary")}>+ New ticket</Link>}
      />

      {tickets.length === 0 ? (
        <EmptyState icon={<LifeBuoyIcon />} title="No support tickets yet" />
      ) : (
        <ul className="space-y-3">
          {tickets.map((t) => (
            <li key={t.id}>
              <Link href={`/staff/support/${t.id}`}
                className="block rounded-2xl border border-mist bg-white p-4 shadow-card transition hover:-translate-y-0.5 hover:border-forest-300 hover:shadow-lift">
                <div className="flex items-center justify-between">
                  <p className="font-medium">{t.title}</p>
                  <Badge tone={TICKET_STATUS_BADGE[t.status]}>{TICKET_STATUS_LABEL[t.status] || t.status}</Badge>
                </div>
                <p className="mt-1 text-xs text-slate-400">{TICKET_PRIORITY_LABEL[t.priority] || t.priority} priority</p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
