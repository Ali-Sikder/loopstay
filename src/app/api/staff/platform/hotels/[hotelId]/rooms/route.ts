import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getStaffSession, canAccessPlatform } from "@/lib/staff-session";
import { canCreateRoom, ROOM_LIMIT_REACHED_ERROR } from "@/lib/limits";

export async function POST(req: Request, { params }: { params: { hotelId: string } }) {
  const session = await getStaffSession();
  if (!session) return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  if (!canAccessPlatform(session.role)) return NextResponse.json({ error: "Not permitted." }, { status: 403 });

  const hotel = await prisma.hotel.findUnique({ where: { id: params.hotelId }, include: { subscription: true } });
  if (!hotel) return NextResponse.json({ error: "Hotel not found." }, { status: 404 });

  let body: { number?: string; type?: string };
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Invalid request." }, { status: 400 }); }

  const number = body.number?.trim();
  if (!number) return NextResponse.json({ error: "Room number is required." }, { status: 400 });

  const existing = await prisma.room.findUnique({ where: { hotelId_number: { hotelId: hotel.id, number } } });
  if (existing) return NextResponse.json({ error: `Room ${number} already exists.` }, { status: 400 });

  const currentCount = await prisma.room.count({ where: { hotelId: hotel.id } });
  if (!canCreateRoom(hotel.subscription, currentCount)) {
    return NextResponse.json({ error: ROOM_LIMIT_REACHED_ERROR }, { status: 400 });
  }

  await prisma.room.create({ data: { hotelId: hotel.id, number, type: body.type?.trim() || null } });

  return NextResponse.json({ ok: true });
}
