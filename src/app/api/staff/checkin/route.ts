import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { generateAccessCode, hashCode } from "@/lib/hash";
import { getStaffSession, canCheckIn } from "@/lib/staff-session";
export async function POST(req: Request) {
  const session = await getStaffSession();
  if (!session) return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  if (!canCheckIn(session.role)) return NextResponse.json({ error: "Not permitted." }, { status: 403 });
  let body: { name?: string; email?: string; phone?: string; roomNumber?: string; nights?: number };
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Invalid request." }, { status: 400 }); }
  const name = body.name?.trim();
  const email = body.email?.trim().toLowerCase() || null;
  const phone = body.phone?.trim() || null;
  const roomNumber = body.roomNumber?.trim();
  const nights = Math.min(Math.max(Number(body.nights) || 1, 1), 60);
  if (!name || !roomNumber) return NextResponse.json({ error: "Guest name and room are required." }, { status: 400 });
  const hotelId = session.hotelId;
  const room = await prisma.room.findUnique({ where: { hotelId_number: { hotelId, number: roomNumber } } });
  if (!room) return NextResponse.json({ error: `Room ${roomNumber} not found.` }, { status: 404 });
  const orConditions = [...(email ? [{ email }] : []), ...(phone ? [{ phone }] : [])];
  let guest = orConditions.length > 0 ? await prisma.guestProfile.findFirst({ where: { hotelId, OR: orConditions } }) : null;
  const checkInAt = new Date();
  const checkOutAt = new Date(checkInAt); checkOutAt.setDate(checkOutAt.getDate() + nights);
  const accessCode = generateAccessCode();
  const accessCodeHash = await hashCode(accessCode);
  const result = await prisma.$transaction(async (tx) => {
    if (guest) {
      guest = await tx.guestProfile.update({ where: { id: guest.id },
        data: { totalStays: { increment: 1 }, name, email: email ?? guest.email, phone: phone ?? guest.phone } });
    } else {
      guest = await tx.guestProfile.create({ data: { hotelId, name, email, phone, totalStays: 1 } });
    }
    const stay = await tx.stay.create({
      data: { hotelId, guestProfileId: guest.id, roomId: room.id, checkInAt, checkOutAt, status: "ACTIVE", accessCodeHash },
    });
    await tx.room.update({ where: { id: room.id }, data: { status: "OCCUPIED" } });
    await tx.stayActivity.create({
      data: { stayId: stay.id, type: "CHECK_IN", message: `Checked in to room ${roomNumber} for ${nights} night${nights > 1 ? "s" : ""}`, actor: session.name },
    });
    return { stay, guest };
  });
  const hotel = await prisma.hotel.findUnique({ where: { id: hotelId }, select: { slug: true } });
  return NextResponse.json({
    accessCode, roomNumber, guestName: result.guest.name,
    checkOutAt: result.stay.checkOutAt.toISOString(), returning: result.guest.totalStays > 1, hotelSlug: hotel?.slug ?? "",
  });
}
