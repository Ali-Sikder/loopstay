import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getStaffSession, canAccessPlatform } from "@/lib/staff-session";
import { HOTEL_STATUSES, ACCOUNT_HEALTHS, HOTEL_TYPES, SALES_STATUSES } from "@/lib/crm";

const SLUG_RE = /^[a-z0-9-]+$/;

const STRING_FIELDS = [
  "address", "website", "contactName", "contactEmail", "contactPhone",
  "leadSource", "churnReason", "internalNotes",
] as const;

const DATE_FIELDS = ["lastContactedAt", "nextFollowUpAt", "goLiveAt"] as const;

const FEATURE_FLAGS = [
  "featureGuestRequestsEnabled", "featureFeedbackEnabled", "featureGuideEnabled",
  "featureBrandingEnabled", "featureStaffTasksEnabled", "featureSupportTicketsEnabled",
  "featureGuestOrderingEnabled",
] as const;

const ONBOARDING_FIELDS = [
  "onboardingHotelCreated", "onboardingRoomsAdded", "onboardingStaffAdded",
  "onboardingBrandingUploaded", "onboardingGuideCompleted", "onboardingQrReady",
  "onboardingManagerTrained", "onboardingGoLive",
] as const;

type Body = Record<string, unknown>;

export async function POST(req: Request, { params }: { params: { hotelId: string } }) {
  const session = await getStaffSession();
  if (!session) return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  if (!canAccessPlatform(session.role)) return NextResponse.json({ error: "Not permitted." }, { status: 403 });

  const hotel = await prisma.hotel.findUnique({ where: { id: params.hotelId } });
  if (!hotel) return NextResponse.json({ error: "Hotel not found." }, { status: 404 });

  let body: Body;
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Invalid request." }, { status: 400 }); }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  if (!name) return NextResponse.json({ error: "Hotel name is required." }, { status: 400 });

  const slug = typeof body.slug === "string" ? body.slug.trim().toLowerCase() : "";
  if (!slug || !SLUG_RE.test(slug)) {
    return NextResponse.json({ error: "Slug must be lowercase letters, numbers, and hyphens only." }, { status: 400 });
  }
  if (slug !== hotel.slug) {
    const clash = await prisma.hotel.findUnique({ where: { slug } });
    if (clash) return NextResponse.json({ error: `A hotel with slug "${slug}" already exists.` }, { status: 400 });
  }

  const status = typeof body.status === "string" ? body.status : "";
  if (status && !HOTEL_STATUSES.includes(status)) return NextResponse.json({ error: "Invalid status." }, { status: 400 });
  const accountHealth = typeof body.accountHealth === "string" ? body.accountHealth : "";
  if (accountHealth && !ACCOUNT_HEALTHS.includes(accountHealth)) return NextResponse.json({ error: "Invalid account health." }, { status: 400 });
  const hotelType = typeof body.hotelType === "string" ? body.hotelType : "";
  if (hotelType && !HOTEL_TYPES.includes(hotelType)) return NextResponse.json({ error: "Invalid hotel type." }, { status: 400 });
  const salesStatus = typeof body.salesStatus === "string" ? body.salesStatus : "";
  if (salesStatus && !SALES_STATUSES.includes(salesStatus)) return NextResponse.json({ error: "Invalid sales status." }, { status: 400 });

  const declaredRoomCount = body.declaredRoomCount !== undefined && body.declaredRoomCount !== "" ? Number(body.declaredRoomCount) : null;

  const data: Record<string, unknown> = {
    name, slug,
    status: status || null,
    accountHealth: accountHealth || null,
    hotelType: hotelType || null,
    salesStatus: salesStatus || null,
    contractSigned: body.contractSigned === true,
    declaredRoomCount: Number.isFinite(declaredRoomCount) ? declaredRoomCount : null,
  };

  for (const field of STRING_FIELDS) {
    const value = body[field];
    data[field] = typeof value === "string" && value.trim() ? value.trim() : null;
  }
  for (const field of DATE_FIELDS) {
    const value = body[field];
    data[field] = typeof value === "string" && value ? new Date(value) : null;
  }
  for (const field of FEATURE_FLAGS) {
    data[field] = body[field] !== false;
  }
  for (const field of ONBOARDING_FIELDS) {
    data[field] = body[field] === true;
  }

  await prisma.hotel.update({ where: { id: hotel.id }, data });

  return NextResponse.json({ ok: true });
}
