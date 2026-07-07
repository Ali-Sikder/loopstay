import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getStaffSession, canAccessPlatform } from "@/lib/staff-session";
import { BILLING_QUERY_CATEGORIES, BILLING_QUERY_STATUSES, BILLING_QUERY_PRIORITIES } from "@/lib/billing";

export async function POST(req: Request) {
  const session = await getStaffSession();
  if (!session) return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  if (!canAccessPlatform(session.role)) return NextResponse.json({ error: "Not permitted." }, { status: 403 });

  let body: {
    hotelId?: string; title?: string; category?: string; status?: string; priority?: string;
    amount?: string; followUpAt?: string; internalNotes?: string;
  };
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Invalid request." }, { status: 400 }); }

  const hotelId = body.hotelId?.trim();
  const title = body.title?.trim();
  if (!hotelId) return NextResponse.json({ error: "Hotel is required." }, { status: 400 });
  if (!title) return NextResponse.json({ error: "Title is required." }, { status: 400 });

  const hotel = await prisma.hotel.findUnique({ where: { id: hotelId } });
  if (!hotel) return NextResponse.json({ error: "Hotel not found." }, { status: 404 });

  const category = body.category || "OTHER";
  const status = body.status || "NEW";
  const priority = body.priority || "NORMAL";
  if (!BILLING_QUERY_CATEGORIES.includes(category)) return NextResponse.json({ error: "Invalid category." }, { status: 400 });
  if (!BILLING_QUERY_STATUSES.includes(status)) return NextResponse.json({ error: "Invalid status." }, { status: 400 });
  if (!BILLING_QUERY_PRIORITIES.includes(priority)) return NextResponse.json({ error: "Invalid priority." }, { status: 400 });

  const amount = body.amount ? Number(body.amount) : null;

  await prisma.billingQuery.create({
    data: {
      hotelId, title, category, status, priority,
      amount: amount !== null && Number.isFinite(amount) ? amount : null,
      followUpAt: body.followUpAt ? new Date(body.followUpAt) : null,
      internalNotes: body.internalNotes?.trim() || null,
    },
  });

  return NextResponse.json({ ok: true });
}
