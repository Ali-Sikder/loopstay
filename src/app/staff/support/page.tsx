import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getStaffSession } from "@/lib/staff-session";
import { TICKET_STATUS_LABEL, TICKET_STATUS_BADGE, TICKET_PRIORITY_LABEL } from "@/lib/tickets";

export default async function StaffSupportPage() {
  const session = await getStaffSession();
  if (!session) redirect("/staff/login");

  const hotel = await prisma.hotel.findUnique({ where: { id: session.hotelId }, select: { featureSupportTicketsEnabled: true } });
  if (!hotel?.featureSupportTicketsEnabled) {
    return (
      <main className="mx-auto max-w-2xl px-6 py-16">
        <h1 className="text-xl font-semibold">Support</h1>
        <p className="mt-2 text-sm text-slate-600">Support tickets are not enabled for your hotel.</p>
      </main>
    );
  }

  const tickets = await prisma.supportTicket.findMany({
    where: { hotelId: session.hotelId },
    orderBy: { updatedAt: "desc" },
  });

  return (
    <main className="mx-auto max-w-2xl px-6 py-10">
      <div className="mb-8 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Support</h1>
          <p className="text-sm text-slate-500">Your hotel's support tickets to the Loomstay team.</p>
        </div>
        <Link href="/staff/support/new" className="whitespace-nowrap rounded-lg bg-brand px-4 py-2.5 text-sm font-medium text-white hover:opacity-90">
          + New ticket
        </Link>
      </div>

      <ul className="space-y-3">
        {tickets.map((t) => (
          <li key={t.id}>
            <Link href={`/staff/support/${t.id}`}
              className="block rounded-xl border border-slate-200 bg-white p-4 transition hover:border-slate-300 hover:shadow-sm">
              <div className="flex items-center justify-between">
                <p className="font-medium">{t.title}</p>
                <span className={`inline-block rounded-full border px-2 py-0.5 text-xs font-medium ${TICKET_STATUS_BADGE[t.status]}`}>
                  {TICKET_STATUS_LABEL[t.status] || t.status}
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-400">{TICKET_PRIORITY_LABEL[t.priority] || t.priority} priority</p>
            </Link>
          </li>
        ))}
        {tickets.length === 0 ? <p className="text-sm text-slate-500">No support tickets yet.</p> : null}
      </ul>
    </main>
  );
}
