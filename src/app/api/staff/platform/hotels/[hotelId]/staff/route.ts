import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getStaffSession, canAccessPlatform } from "@/lib/staff-session";
import { ALL_STAFF_ROLES } from "@/lib/roles";
import { canCreateStaff, STAFF_LIMIT_REACHED_ERROR } from "@/lib/limits";
import { generateAccessCode, hashPassword } from "@/lib/hash";

export async function POST(req: Request, { params }: { params: { hotelId: string } }) {
  const session = await getStaffSession();
  if (!session) return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  if (!canAccessPlatform(session.role)) return NextResponse.json({ error: "Not permitted." }, { status: 403 });

  const hotel = await prisma.hotel.findUnique({ where: { id: params.hotelId }, include: { subscription: true } });
  if (!hotel) return NextResponse.json({ error: "Hotel not found." }, { status: 404 });

  let body: { name?: string; email?: string; role?: string };
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Invalid request." }, { status: 400 }); }

  const name = body.name?.trim();
  const email = body.email?.trim().toLowerCase();
  const role = body.role?.trim();
  if (!name) return NextResponse.json({ error: "Staff name is required." }, { status: 400 });
  if (!email) return NextResponse.json({ error: "Staff email is required." }, { status: 400 });
  if (!role || !ALL_STAFF_ROLES.includes(role)) return NextResponse.json({ error: "Invalid role." }, { status: 400 });

  const existing = await prisma.staffUser.findUnique({ where: { email } });
  if (existing) return NextResponse.json({ error: `A staff user with email "${email}" already exists.` }, { status: 400 });

  const currentCount = await prisma.staffUser.count({ where: { hotelId: hotel.id } });
  if (!canCreateStaff(hotel.subscription, currentCount)) {
    return NextResponse.json({ error: STAFF_LIMIT_REACHED_ERROR }, { status: 400 });
  }

  const tempPassword = generateAccessCode(10);
  await prisma.staffUser.create({
    data: { hotelId: hotel.id, name, email, role, passwordHash: await hashPassword(tempPassword) },
  });

  return NextResponse.json({ ok: true, tempPassword });
}
