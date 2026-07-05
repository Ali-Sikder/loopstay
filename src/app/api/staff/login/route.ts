import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyPassword } from "@/lib/hash";
import { setStaffSession } from "@/lib/staff-session";
export async function POST(req: Request) {
  let body: { email?: string; password?: string };
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Invalid request." }, { status: 400 }); }
  const email = body.email?.trim().toLowerCase(), password = body.password;
  if (!email || !password) return NextResponse.json({ error: "Email and password are required." }, { status: 400 });
  const staff = await prisma.staffUser.findUnique({ where: { email } });
  const invalid = NextResponse.json({ error: "Incorrect email or password." }, { status: 401 });
  if (!staff || !(await verifyPassword(password, staff.passwordHash))) return invalid;
  setStaffSession(staff.id);
  return NextResponse.json({ ok: true });
}
