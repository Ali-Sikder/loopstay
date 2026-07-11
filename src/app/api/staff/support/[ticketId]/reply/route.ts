import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getStaffSession } from "@/lib/staff-session";

export async function POST(req: Request, props: { params: Promise<{ ticketId: string }> }) {
  const params = await props.params;
  const session = await getStaffSession();
  if (!session) return NextResponse.json({ error: "Not signed in." }, { status: 401 });

  const ticket = await prisma.supportTicket.findFirst({ where: { id: params.ticketId, hotelId: session.hotelId } });
  if (!ticket) return NextResponse.json({ error: "Ticket not found." }, { status: 404 });

  let body: { body?: string };
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Invalid request." }, { status: 400 }); }

  const text = body.body?.trim();
  if (!text) return NextResponse.json({ error: "Message is required." }, { status: 400 });

  await prisma.supportTicketMessage.create({
    data: { ticketId: ticket.id, author: "HOTEL_STAFF", authorName: session.name, body: text },
  });
  await prisma.supportTicket.update({ where: { id: ticket.id }, data: { updatedAt: new Date() } });

  return NextResponse.json({ ok: true });
}
