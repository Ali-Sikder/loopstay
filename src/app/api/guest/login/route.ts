import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyCode } from "@/lib/hash";
import { createGuestSession } from "@/lib/guest-session";
export async function POST(req: Request) {
  let body: { hotelSlug?: string; roomNumber?: string; accessCode?: string };
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Invalid request." }, { status: 400 }); }
  const hotelSlug = body.hotelSlug?.trim(), roomNumber = body.roomNumber?.trim(), accessCode = body.accessCode?.trim();
  if (!hotelSlug || !roomNumber || !accessCode) return NextResponse.json({ error: "Room number and access code are required." }, { status: 400 });
  const hotel = await prisma.hotel.findUnique({ where: { slug: hotelSlug } });
  if (!hotel) return NextResponse.json({ error: "Hotel not found." }, { status: 404 });
  const now = new Date();
  const candidates = await prisma.stay.findMany({
    where: { hotelId: hotel.id, status: "ACTIVE", checkOutAt: { gt: now }, room: { number: roomNumber } },
  });
  const invalid = NextResponse.json({ error: "Incorrect room number or access code." }, { status: 401 });
  if (candidates.length === 0) return invalid;
  for (const stay of candidates) {
    if (await verifyCode(accessCode, stay.accessCodeHash)) {
      await createGuestSession(stay.id, stay.checkOutAt);
      return NextResponse.json({ ok: true });
    }
  }
  return invalid;
}
