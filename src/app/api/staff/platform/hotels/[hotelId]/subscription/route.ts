import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getStaffSession, canAccessPlatform } from "@/lib/staff-session";
import { PLAN_NAMES, BILLING_CYCLES, SUBSCRIPTION_STATUSES } from "@/lib/subscriptions";

type Body = Record<string, unknown>;

function toNullableInt(value: unknown): number | null {
  if (value === undefined || value === null || value === "") return null;
  const n = Number(value);
  return Number.isFinite(n) ? Math.max(0, Math.trunc(n)) : null;
}

function toNullableFloat(value: unknown): number | null {
  if (value === undefined || value === null || value === "") return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

function toNullableDate(value: unknown): Date | null {
  return typeof value === "string" && value ? new Date(value) : null;
}

export async function POST(req: Request, { params }: { params: { hotelId: string } }) {
  const session = await getStaffSession();
  if (!session) return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  if (!canAccessPlatform(session.role)) return NextResponse.json({ error: "Not permitted." }, { status: 403 });

  const hotel = await prisma.hotel.findUnique({ where: { id: params.hotelId } });
  if (!hotel) return NextResponse.json({ error: "Hotel not found." }, { status: 404 });

  let body: Body;
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Invalid request." }, { status: 400 }); }

  const planName = typeof body.planName === "string" ? body.planName : "";
  if (planName && !PLAN_NAMES.includes(planName)) return NextResponse.json({ error: "Invalid plan name." }, { status: 400 });
  const billingCycle = typeof body.billingCycle === "string" ? body.billingCycle : "";
  if (billingCycle && !BILLING_CYCLES.includes(billingCycle)) return NextResponse.json({ error: "Invalid billing cycle." }, { status: 400 });
  const status = typeof body.status === "string" ? body.status : "";
  if (status && !SUBSCRIPTION_STATUSES.includes(status)) return NextResponse.json({ error: "Invalid subscription status." }, { status: 400 });

  const data = {
    planName: planName || null,
    monthlyPrice: toNullableFloat(body.monthlyPrice),
    billingCycle: billingCycle || null,
    status: status || null,
    trialStartAt: toNullableDate(body.trialStartAt),
    trialEndAt: toNullableDate(body.trialEndAt),
    nextBillingAt: toNullableDate(body.nextBillingAt),
    roomLimit: toNullableInt(body.roomLimit),
    staffLimit: toNullableInt(body.staffLimit),
    featureNotes: typeof body.featureNotes === "string" && body.featureNotes.trim() ? body.featureNotes.trim() : null,
  };

  await prisma.hotelSubscription.upsert({
    where: { hotelId: hotel.id },
    create: { hotelId: hotel.id, ...data },
    update: data,
  });

  return NextResponse.json({ ok: true });
}
