import { cookies } from "next/headers";
import { prisma } from "./prisma";
import { sign, unsign } from "./crypto";

export * from "./permissions";

type Role = string;

export const STAFF_COOKIE = "loomstay_staff";

type StaffSession = { id: string; name: string; role: Role; hotelId: string };

export async function setStaffSession(staffUserId: string) {
  const cookieStore = await cookies();
  cookieStore.set(STAFF_COOKIE, sign(staffUserId), {
    httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production",
    path: "/", maxAge: 60 * 60 * 12,
  });
}
export async function getStaffSession(): Promise<StaffSession | null> {
  const cookieStore = await cookies();
  const staffId = unsign(cookieStore.get(STAFF_COOKIE)?.value);
  if (!staffId) return null;
  const staff = await prisma.staffUser.findUnique({ where: { id: staffId } });
  if (!staff || !staff.active) return null;
  return { id: staff.id, name: staff.name, role: staff.role, hotelId: staff.hotelId };
}
export async function clearStaffSession() { (await cookies()).delete(STAFF_COOKIE); }
