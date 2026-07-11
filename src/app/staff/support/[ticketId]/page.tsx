import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getStaffSession } from "@/lib/staff-session";
import { TICKET_STATUS_LABEL, TICKET_STATUS_BADGE, TICKET_PRIORITY_LABEL, TICKET_CATEGORY_LABEL } from "@/lib/tickets";
import { formatDateTime } from "@/lib/requests";
import PageHeader from "@/components/ui/PageHeader";
import Badge from "@/components/ui/Badge";
import Card from "@/components/ui/Card";
import SupportTicketReplyForm from "./SupportTicketReplyForm";

export default async function StaffSupportTicketPage(props: { params: Promise<{ ticketId: string }> }) {
  const params = await props.params;
  const session = await getStaffSession();
  if (!session) redirect("/staff/login");

  const ticket = await prisma.supportTicket.findFirst({
    where: { id: params.ticketId, hotelId: session.hotelId },
    include: { messages: { orderBy: { createdAt: "asc" } } },
  });
  if (!ticket) notFound();

  const publicMessages = ticket.messages.filter((m) => !m.internal);

  return (
    <div>
      <PageHeader
        title={ticket.title}
        description={`${TICKET_CATEGORY_LABEL[ticket.category] || ticket.category} · ${TICKET_PRIORITY_LABEL[ticket.priority] || ticket.priority} priority${ticket.location ? ` · ${ticket.location}` : ""}`}
        back={{ href: "/staff/support", label: "Support" }}
        action={<Badge tone={TICKET_STATUS_BADGE[ticket.status]}>{TICKET_STATUS_LABEL[ticket.status] || ticket.status}</Badge>}
      />

      <Card title="Conversation" className="mb-6">
        <ul className="space-y-3">
          {publicMessages.map((m) => (
            <li key={m.id} className={`rounded-xl border p-4 text-sm ${m.author === "PLATFORM" ? "border-sky-200 bg-sky-50" : "border-slate-200 bg-white"}`}>
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>{m.authorName} {m.author === "PLATFORM" ? "(Loomstay support)" : ""}</span>
                <span>{formatDateTime(m.createdAt)}</span>
              </div>
              <p className="mt-1 text-slate-700">{m.body}</p>
            </li>
          ))}
          {publicMessages.length === 0 ? <p className="text-sm text-slate-400">No messages yet.</p> : null}
        </ul>
      </Card>

      <SupportTicketReplyForm ticketId={ticket.id} />
    </div>
  );
}
