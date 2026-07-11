import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getPlatformSession } from "@/lib/platform-session";
import { generateAccessCode, hashPassword } from "@/lib/hash";

export async function POST(
  req: Request,
  props: { params: Promise<{ hotelId: string; staffId: string }> }
) {
  const params = await props.params;
  const session = await getPlatformSession();
  if (!session) return NextResponse.json({ error: "Not signed in." }, { status: 401 });

  const staff = await prisma.staffUser.findFirst({ where: { id: params.staffId, hotelId: params.hotelId } });
  if (!staff) return NextResponse.json({ error: "Staff user not found." }, { status: 404 });

  let body: { action?: string };
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Invalid request." }, { status: 400 }); }

  if (body.action === "deactivate") {
    if (staff.id === session.id) return NextResponse.json({ error: "You cannot deactivate your own account." }, { status: 400 });
    await prisma.staffUser.update({ where: { id: staff.id }, data: { active: false } });
    return NextResponse.json({ ok: true });
  }

  if (body.action === "activate") {
    await prisma.staffUser.update({ where: { id: staff.id }, data: { active: true } });
    return NextResponse.json({ ok: true });
  }

  if (body.action === "reset_password") {
    const tempPassword = generateAccessCode(10);
    await prisma.staffUser.update({ where: { id: staff.id }, data: { passwordHash: await hashPassword(tempPassword) } });
    return NextResponse.json({ ok: true, tempPassword });
  }

  return NextResponse.json({ error: "Invalid action." }, { status: 400 });
}
