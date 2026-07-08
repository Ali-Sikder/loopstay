import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyPassword } from "@/lib/hash";
import { setPlatformSession } from "@/lib/platform-session";
export async function POST(req: Request) {
  let body: { email?: string; password?: string };
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Invalid request." }, { status: 400 }); }
  const email = body.email?.trim().toLowerCase(), password = body.password;
  if (!email || !password) return NextResponse.json({ error: "Email and password are required." }, { status: 400 });
  const user = await prisma.platformUser.findUnique({ where: { email } });
  const invalid = NextResponse.json({ error: "Incorrect email or password." }, { status: 401 });
  if (!user || !user.active || !(await verifyPassword(password, user.passwordHash))) return invalid;
  setPlatformSession(user.id);
  return NextResponse.json({ ok: true });
}
