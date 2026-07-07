import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getStaffSession, canAccessPlatform } from "@/lib/staff-session";
import { TICKET_CATEGORY_LABEL } from "@/lib/tickets";
import { formatDateTime } from "@/lib/requests";
import PlatformTicketPanel from "./PlatformTicketPanel";

export default async function PlatformTicketDetailPage({ params }: { params: { ticketId: string } }) {
  const session = await getStaffSession();
  if (!session) redirect("/staff/login");
  if (!canAccessPlatform(session.role)) redirect("/staff/dashboard");

  const ticket = await prisma.supportTicket.findUnique({
    where: { id: params.ticketId },
    include: {
      hotel: { select: { id: true, name: true } },
      createdByStaff: { select: { name: true } },
      messages: { orderBy: { createdAt: "asc" } },
    },
  });
  if (!ticket) notFound();

  const platformAdmins = await prisma.staffUser.findMany({
    where: { role: "PLATFORM_ADMIN", active: true },
    select: { id: true, name: true },
    orderBy: { name: "asc" },
  });

  return (
    <main className="mx-auto max-w-2xl px-6 py-10">
      <div className="mb-6">
        <Link href="/staff/platform/tickets" className="text-sm text-brand hover:underline">← Support tickets</Link>
        <h1 className="mt-2 text-2xl font-semibold">{ticket.title}</h1>
        <p className="mt-1 text-sm text-slate-500">
          <Link href={`/staff/platform/hotels/${ticket.hotel.id}`} className="hover:underline">{ticket.hotel.name}</Link>
          {" · "}From {ticket.createdByStaff?.name ?? "Unknown"} · {TICKET_CATEGORY_LABEL[ticket.category] || ticket.category}
          {ticket.location ? ` · ${ticket.location}` : ""}
        </p>
        <p className="text-xs text-slate-400">Created {formatDateTime(ticket.createdAt)} · Updated {formatDateTime(ticket.updatedAt)}</p>
      </div>

      <ul className="mb-6 space-y-3">
        {ticket.messages.map((m) => (
          <li key={m.id} className={`rounded-xl border p-4 text-sm ${m.internal ? "border-amber-200 bg-amber-50" : m.author === "PLATFORM" ? "border-sky-200 bg-sky-50" : "border-slate-200 bg-white"}`}>
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>{m.authorName} {m.internal ? "(internal note)" : m.author === "PLATFORM" ? "(Loomstay support)" : ""}</span>
              <span>{formatDateTime(m.createdAt)}</span>
            </div>
            <p className="mt-1 text-slate-700">{m.body}</p>
          </li>
        ))}
      </ul>

      <PlatformTicketPanel
        ticketId={ticket.id} status={ticket.status} priority={ticket.priority}
        assignedToPlatformStaffId={ticket.assignedToPlatformStaffId} platformAdmins={platformAdmins}
      />
    </main>
  );
}
