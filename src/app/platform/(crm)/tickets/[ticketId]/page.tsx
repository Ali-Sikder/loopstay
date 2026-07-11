import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getPlatformSession } from "@/lib/platform-session";
import { TICKET_CATEGORY_LABEL } from "@/lib/tickets";
import { formatDateTime } from "@/lib/requests";
import PageHeader from "@/components/ui/PageHeader";
import PlatformTicketPanel from "./PlatformTicketPanel";

export default async function PlatformTicketDetailPage(props: { params: Promise<{ ticketId: string }> }) {
  const params = await props.params;
  const session = await getPlatformSession();
  if (!session) redirect("/platform/login");

  const ticket = await prisma.supportTicket.findUnique({
    where: { id: params.ticketId },
    include: {
      hotel: { select: { id: true, name: true } },
      createdByStaff: { select: { name: true } },
      messages: { orderBy: { createdAt: "asc" } },
    },
  });
  if (!ticket) notFound();

  const platformAdmins = await prisma.platformUser.findMany({
    where: { active: true },
    select: { id: true, name: true },
    orderBy: { name: "asc" },
  });

  return (
    <div>
      <PageHeader
        eyebrow="Platform Admin"
        title={ticket.title}
        description={`${ticket.hotel.name} · From ${ticket.createdByStaff?.name ?? "Unknown"} · ${TICKET_CATEGORY_LABEL[ticket.category] || ticket.category}${ticket.location ? ` · ${ticket.location}` : ""}`}
        back={{ href: "/platform/tickets", label: "Support tickets" }}
      />
      <p className="-mt-4 mb-6 text-xs text-slate-400">
        <Link href={`/platform/hotels/${ticket.hotel.id}`} className="hover:underline">View hotel</Link>
        {" · "}Created {formatDateTime(ticket.createdAt)} · Updated {formatDateTime(ticket.updatedAt)}
      </p>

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
    </div>
  );
}
