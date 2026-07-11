import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getStaffSession, canViewStays } from "@/lib/staff-session";
import { checkoutStay } from "@/lib/checkout";
export async function POST(_req: Request, props: { params: Promise<{ stayId: string }> }) {
  const params = await props.params;
  const session = await getStaffSession();
  if (!session) return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  if (!canViewStays(session.role)) return NextResponse.json({ error: "Not permitted." }, { status: 403 });
  const stay = await prisma.stay.findFirst({ where: { id: params.stayId, hotelId: session.hotelId }, select: { id: true } });
  if (!stay) return NextResponse.json({ error: "Stay not found." }, { status: 404 });
  await checkoutStay(stay.id, { actor: session.name });
  return NextResponse.json({ ok: true });
}
