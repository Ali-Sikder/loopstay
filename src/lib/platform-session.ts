import { cookies } from "next/headers";
import { prisma } from "./prisma";
import { sign, unsign } from "./crypto";

// Loomstay back-office session. Deliberately separate from staff-session.ts:
// different cookie, different table — a hotel staff login can never reach
// the platform CRM, and vice versa.

export const PLATFORM_COOKIE = "loomstay_platform";

type PlatformSession = { id: string; name: string };

export async function setPlatformSession(platformUserId: string) {
  const cookieStore = await cookies();
  cookieStore.set(PLATFORM_COOKIE, sign(platformUserId), {
    httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production",
    path: "/", maxAge: 60 * 60 * 12,
  });
}
export async function getPlatformSession(): Promise<PlatformSession | null> {
  const cookieStore = await cookies();
  const userId = unsign(cookieStore.get(PLATFORM_COOKIE)?.value);
  if (!userId) return null;
  const user = await prisma.platformUser.findUnique({ where: { id: userId } });
  if (!user || !user.active) return null;
  return { id: user.id, name: user.name };
}
export async function clearPlatformSession() { (await cookies()).delete(PLATFORM_COOKIE); }
