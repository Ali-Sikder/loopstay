import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getStaffSession, canEditContent } from "@/lib/staff-session";
import { GUIDE_CATEGORIES } from "@/lib/guide";

export async function POST(req: Request) {
  const session = await getStaffSession();
  if (!session) return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  if (!canEditContent(session.role)) return NextResponse.json({ error: "Not permitted." }, { status: 403 });

  let body: { title?: string; category?: string; body?: string; published?: boolean };
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Invalid request." }, { status: 400 }); }

  const title = body.title?.trim();
  const category = body.category || "OTHER";
  const text = body.body?.trim();

  if (!title) return NextResponse.json({ error: "Title is required." }, { status: 400 });
  if (!GUIDE_CATEGORIES.includes(category)) return NextResponse.json({ error: "Invalid category." }, { status: 400 });
  if (!text) return NextResponse.json({ error: "Body is required." }, { status: 400 });

  const item = await prisma.guideItem.create({
    data: { hotelId: session.hotelId, title, category, body: text, published: !!body.published },
  });

  return NextResponse.json({ id: item.id });
}
