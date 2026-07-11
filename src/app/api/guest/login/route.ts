import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyCode } from "@/lib/hash";
import { createGuestSession } from "@/lib/guest-session";
import { checkLoginLimit, clearLoginFailures, clientIp, loginIdentifier, rateLimitedResponse, recordLoginFailure } from "@/lib/login-rate-limit";
export async function POST(req: Request) {
  let body: { hotelSlug?: string; roomNumber?: string; accessCode?: string };
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Invalid request." }, { status: 400 }); }
  const hotelSlug = body.hotelSlug?.trim(), roomNumber = body.roomNumber?.trim(), accessCode = body.accessCode?.trim();
  if (!hotelSlug || !roomNumber || !accessCode) return NextResponse.json({ error: "Room number and access code are required." }, { status: 400 });
  const identifier = loginIdentifier(hotelSlug, roomNumber, clientIp(req));
  const limit = await checkLoginLimit("GUEST", identifier);
  if (!limit.allowed) return rateLimitedResponse(limit.retryAfterSeconds);
  const hotel = await prisma.hotel.findUnique({ where: { slug: hotelSlug } });
  const invalid = NextResponse.json({ error: "Incorrect room number or access code." }, { status: 401 });
  if (!hotel) {
    await recordLoginFailure("GUEST", identifier);
    return invalid;
  }
  const now = new Date();
  const candidates = await prisma.stay.findMany({
    where: { hotelId: hotel.id, status: "ACTIVE", checkOutAt: { gt: now }, room: { number: roomNumber } },
  });
  if (candidates.length === 0) {
    await recordLoginFailure("GUEST", identifier);
    return invalid;
  }
  for (const stay of candidates) {
    if (await verifyCode(accessCode, stay.accessCodeHash)) {
      await clearLoginFailures("GUEST", identifier);
      await createGuestSession(stay.id, stay.checkOutAt);
      return NextResponse.json({ ok: true });
    }
  }
  await recordLoginFailure("GUEST", identifier);
  return invalid;
}
