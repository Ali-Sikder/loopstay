import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getStaffSession, canEditContent } from "@/lib/staff-session";

const EDITABLE_FIELDS = [
  "name",
  "brandColor",
  "logoUrl",
  "coverImageUrl",
  "wifiInfo",
  "parkingInfo",
  "breakfastInfo",
  "checkoutInfo",
  "emergencyInfo",
] as const;

type EditableField = (typeof EDITABLE_FIELDS)[number];
type Body = Partial<Record<EditableField, string>>;

export async function POST(req: Request) {
  const session = await getStaffSession();
  if (!session) return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  if (!canEditContent(session.role)) return NextResponse.json({ error: "Not permitted." }, { status: 403 });

  let body: Body;
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Invalid request." }, { status: 400 }); }

  const name = body.name?.trim();
  if (!name) return NextResponse.json({ error: "Hotel name is required." }, { status: 400 });

  const brandColor = body.brandColor?.trim();
  if (brandColor && !/^#[0-9a-fA-F]{6}$/.test(brandColor)) {
    return NextResponse.json({ error: "Brand color must be a hex value like #0f766e." }, { status: 400 });
  }

  const data: Record<string, string | null> = { name };
  if (brandColor) data.brandColor = brandColor;
  for (const field of EDITABLE_FIELDS) {
    if (field === "name" || field === "brandColor") continue;
    const value = body[field];
    data[field] = value?.trim() ? value.trim() : null;
  }

  await prisma.hotel.update({ where: { id: session.hotelId }, data });

  return NextResponse.json({ ok: true });
}
