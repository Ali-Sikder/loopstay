import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getStaffSession, canAccessPlatform } from "@/lib/staff-session";
import { HOTEL_STATUSES, ACCOUNT_HEALTHS, HOTEL_TYPES, SALES_STATUSES } from "@/lib/crm";

const SLUG_RE = /^[a-z0-9-]+$/;

export async function POST(req: Request) {
  const session = await getStaffSession();
  if (!session) return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  if (!canAccessPlatform(session.role)) return NextResponse.json({ error: "Not permitted." }, { status: 403 });

  let body: Record<string, string | undefined>;
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Invalid request." }, { status: 400 }); }

  const name = body.name?.trim();
  const slug = body.slug?.trim().toLowerCase();
  if (!name) return NextResponse.json({ error: "Hotel name is required." }, { status: 400 });
  if (!slug || !SLUG_RE.test(slug)) {
    return NextResponse.json({ error: "Slug is required and must be lowercase letters, numbers, and hyphens only." }, { status: 400 });
  }
  if (body.status && !HOTEL_STATUSES.includes(body.status)) return NextResponse.json({ error: "Invalid status." }, { status: 400 });
  if (body.accountHealth && !ACCOUNT_HEALTHS.includes(body.accountHealth)) return NextResponse.json({ error: "Invalid account health." }, { status: 400 });
  if (body.hotelType && !HOTEL_TYPES.includes(body.hotelType)) return NextResponse.json({ error: "Invalid hotel type." }, { status: 400 });
  if (body.salesStatus && !SALES_STATUSES.includes(body.salesStatus)) return NextResponse.json({ error: "Invalid sales status." }, { status: 400 });

  const existing = await prisma.hotel.findUnique({ where: { slug } });
  if (existing) return NextResponse.json({ error: `A hotel with slug "${slug}" already exists.` }, { status: 400 });

  const declaredRoomCount = body.declaredRoomCount ? Number(body.declaredRoomCount) : null;

  const hotel = await prisma.hotel.create({
    data: {
      name, slug,
      status: body.status || null,
      accountHealth: body.accountHealth || null,
      hotelType: body.hotelType || null,
      address: body.address?.trim() || null,
      website: body.website?.trim() || null,
      contactName: body.contactName?.trim() || null,
      contactEmail: body.contactEmail?.trim() || null,
      contactPhone: body.contactPhone?.trim() || null,
      declaredRoomCount: Number.isFinite(declaredRoomCount) ? declaredRoomCount : null,
      leadSource: body.leadSource?.trim() || null,
      salesStatus: body.salesStatus || null,
      onboardingHotelCreated: true,
    },
  });

  return NextResponse.json({ ok: true, hotelId: hotel.id });
}
