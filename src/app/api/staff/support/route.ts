import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getStaffSession } from "@/lib/staff-session";
import { TICKET_CATEGORIES, TICKET_PRIORITIES } from "@/lib/tickets";

export async function POST(req: Request) {
  const session = await getStaffSession();
  if (!session) return NextResponse.json({ error: "Not signed in." }, { status: 401 });

  const hotel = await prisma.hotel.findUnique({ where: { id: session.hotelId }, select: { featureSupportTicketsEnabled: true } });
  if (!hotel?.featureSupportTicketsEnabled) return NextResponse.json({ error: "Support tickets are not enabled for this hotel." }, { status: 403 });

  let body: { title?: string; category?: string; priority?: string; message?: string; location?: string };
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Invalid request." }, { status: 400 }); }

  const title = body.title?.trim();
  const message = body.message?.trim();
  if (!title) return NextResponse.json({ error: "Title is required." }, { status: 400 });
  if (!message) return NextResponse.json({ error: "Message is required." }, { status: 400 });

  const category = body.category || "OTHER";
  const priority = body.priority || "NORMAL";
  if (!TICKET_CATEGORIES.includes(category)) return NextResponse.json({ error: "Invalid category." }, { status: 400 });
  if (!TICKET_PRIORITIES.includes(priority)) return NextResponse.json({ error: "Invalid priority." }, { status: 400 });

  const ticket = await prisma.supportTicket.create({
    data: {
      hotelId: session.hotelId, createdByStaffId: session.id, title, category, priority,
      location: body.location?.trim() || null,
      messages: { create: [{ author: "HOTEL_STAFF", authorName: session.name, body: message }] },
    },
  });

  return NextResponse.json({ ok: true, ticketId: ticket.id });
}
