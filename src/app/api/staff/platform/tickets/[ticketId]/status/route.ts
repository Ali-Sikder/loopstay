import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getStaffSession, canAccessPlatform } from "@/lib/staff-session";
import { TICKET_STATUSES, TICKET_PRIORITIES } from "@/lib/tickets";

export async function POST(req: Request, { params }: { params: { ticketId: string } }) {
  const session = await getStaffSession();
  if (!session) return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  if (!canAccessPlatform(session.role)) return NextResponse.json({ error: "Not permitted." }, { status: 403 });

  const ticket = await prisma.supportTicket.findUnique({ where: { id: params.ticketId } });
  if (!ticket) return NextResponse.json({ error: "Ticket not found." }, { status: 404 });

  let body: { status?: string; priority?: string; assignedToPlatformStaffId?: string | null };
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Invalid request." }, { status: 400 }); }

  const status = body.status || ticket.status;
  const priority = body.priority || ticket.priority;
  if (!TICKET_STATUSES.includes(status)) return NextResponse.json({ error: "Invalid status." }, { status: 400 });
  if (!TICKET_PRIORITIES.includes(priority)) return NextResponse.json({ error: "Invalid priority." }, { status: 400 });

  let assignedToPlatformStaffId = ticket.assignedToPlatformStaffId;
  if (body.assignedToPlatformStaffId !== undefined) {
    if (body.assignedToPlatformStaffId === null || body.assignedToPlatformStaffId === "") {
      assignedToPlatformStaffId = null;
    } else {
      const assignee = await prisma.staffUser.findUnique({ where: { id: body.assignedToPlatformStaffId } });
      if (!assignee || assignee.role !== "PLATFORM_ADMIN") {
        return NextResponse.json({ error: "Invalid assignee." }, { status: 400 });
      }
      assignedToPlatformStaffId = assignee.id;
    }
  }

  await prisma.supportTicket.update({ where: { id: ticket.id }, data: { status, priority, assignedToPlatformStaffId } });

  return NextResponse.json({ ok: true });
}
