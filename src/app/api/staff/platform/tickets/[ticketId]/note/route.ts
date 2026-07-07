import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getStaffSession, canAccessPlatform } from "@/lib/staff-session";

export async function POST(req: Request, { params }: { params: { ticketId: string } }) {
  const session = await getStaffSession();
  if (!session) return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  if (!canAccessPlatform(session.role)) return NextResponse.json({ error: "Not permitted." }, { status: 403 });

  const ticket = await prisma.supportTicket.findUnique({ where: { id: params.ticketId } });
  if (!ticket) return NextResponse.json({ error: "Ticket not found." }, { status: 404 });

  let body: { body?: string };
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Invalid request." }, { status: 400 }); }

  const text = body.body?.trim();
  if (!text) return NextResponse.json({ error: "Note is required." }, { status: 400 });

  await prisma.supportTicketMessage.create({
    data: { ticketId: ticket.id, author: "PLATFORM", authorName: session.name, body: text, internal: true },
  });
  await prisma.supportTicket.update({ where: { id: ticket.id }, data: { updatedAt: new Date() } });

  return NextResponse.json({ ok: true });
}
