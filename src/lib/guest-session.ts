import { cookies } from "next/headers";
import { prisma } from "./prisma";
import { randomToken } from "./crypto";

export const GUEST_COOKIE = "loomstay_guest";

type ActiveGuestSession = {
  stayId: string; hotelId: string; hotelSlug: string;
  guestProfileId: string; guestName: string; roomNumber: string;
  checkOutAt: Date; totalStays: number;
};

export async function createGuestSession(stayId: string, checkOutAt: Date) {
  const token = randomToken();
  await prisma.guestSession.create({ data: { stayId, token, expiresAt: checkOutAt } });
  const cookieStore = await cookies();
  cookieStore.set(GUEST_COOKIE, token, {
    httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production",
    path: "/", expires: checkOutAt,
  });
}

export async function getGuestSession(): Promise<ActiveGuestSession | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(GUEST_COOKIE)?.value;
  if (!token) return null;
  const session = await prisma.guestSession.findUnique({
    where: { token },
    include: { stay: { include: { guestProfile: true, room: true, hotel: true } } },
  });
  if (!session || session.revokedAt) return null;
  const now = new Date();
  if (session.expiresAt <= now) return null;
  const { stay } = session;
  if (stay.status !== "ACTIVE") return null;
  if (stay.checkOutAt <= now) return null;
  return {
    stayId: stay.id, hotelId: stay.hotelId, hotelSlug: stay.hotel.slug,
    guestProfileId: stay.guestProfileId, guestName: stay.guestProfile.name,
    roomNumber: stay.room.number, checkOutAt: stay.checkOutAt, totalStays: stay.guestProfile.totalStays,
  };
}

export async function endGuestSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(GUEST_COOKIE)?.value;
  if (token) await prisma.guestSession.update({ where: { token }, data: { revokedAt: new Date() } }).catch(() => {});
  cookieStore.delete(GUEST_COOKIE);
}
