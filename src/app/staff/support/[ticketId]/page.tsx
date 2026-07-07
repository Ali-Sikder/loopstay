import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getStaffSession } from "@/lib/staff-session";
import { TICKET_STATUS_LABEL, TICKET_STATUS_BADGE, TICKET_PRIORITY_LABEL, TICKET_CATEGORY_LABEL } from "@/lib/tickets";
import { formatDateTime } from "@/lib/requests";
import SupportTicketReplyForm from "./SupportTicketReplyForm";

export default async function StaffSupportTicketPage({ params }: { params: { ticketId: string } }) {
  const session = await getStaffSession();
  if (!session) redirect("/staff/login");

  const ticket = await prisma.supportTicket.findFirst({
    where: { id: params.ticketId, hotelId: session.hotelId },
    include: { messages: { orderBy: { createdAt: "asc" } } },
  });
  if (!ticket) notFound();

  const publicMessages = ticket.messages.filter((m) => !m.internal);

  return (
    <main className="mx-auto max-w-2xl px-6 py-10">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold">{ticket.title}</h1>
        <p className="mt-1 text-sm text-slate-500">
          {TICKET_CATEGORY_LABEL[ticket.category] || ticket.category} · {TICKET_PRIORITY_LABEL[ticket.priority] || ticket.priority} priority
          {ticket.location ? ` · ${ticket.location}` : ""}
        </p>
        <span className={`mt-2 inline-block rounded-full border px-2 py-0.5 text-xs font-medium ${TICKET_STATUS_BADGE[ticket.status]}`}>
          {TICKET_STATUS_LABEL[ticket.status] || ticket.status}
        </span>
      </div>

      <ul className="mb-6 space-y-3">
        {publicMessages.map((m) => (
          <li key={m.id} className={`rounded-xl border p-4 text-sm ${m.author === "PLATFORM" ? "border-sky-200 bg-sky-50" : "border-slate-200 bg-white"}`}>
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>{m.authorName} {m.author === "PLATFORM" ? "(Loomstay support)" : ""}</span>
              <span>{formatDateTime(m.createdAt)}</span>
            </div>
            <p className="mt-1 text-slate-700">{m.body}</p>
          </li>
        ))}
      </ul>

      <SupportTicketReplyForm ticketId={ticket.id} />
    </main>
  );
}
