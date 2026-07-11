import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getStaffSession, canEditContent } from "@/lib/staff-session";
import { MENU_CATEGORIES, ORDER_DEPARTMENTS } from "@/lib/orders";

export async function POST(req: Request, props: { params: Promise<{ itemId: string }> }) {
  const params = await props.params;
  const session = await getStaffSession();
  if (!session) return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  if (!canEditContent(session.role)) return NextResponse.json({ error: "Not permitted." }, { status: 403 });

  const item = await prisma.menuItem.findFirst({ where: { id: params.itemId, hotelId: session.hotelId } });
  if (!item) return NextResponse.json({ error: "Menu item not found." }, { status: 404 });

  let body: {
    name?: string; category?: string; description?: string; price?: string; currency?: string;
    available?: boolean; complimentary?: boolean; department?: string; sortOrder?: string;
  };
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Invalid request." }, { status: 400 }); }

  const name = body.name?.trim();
  const price = Number(body.price);
  if (!name) return NextResponse.json({ error: "Item name is required." }, { status: 400 });
  if (!Number.isFinite(price) || price < 0) return NextResponse.json({ error: "Price must be zero or a positive number." }, { status: 400 });

  const category = body.category || "OTHER";
  const department = body.department || "OTHER";
  if (!MENU_CATEGORIES.includes(category)) return NextResponse.json({ error: "Invalid category." }, { status: 400 });
  if (!ORDER_DEPARTMENTS.includes(department)) return NextResponse.json({ error: "Invalid department." }, { status: 400 });

  await prisma.menuItem.update({
    where: { id: item.id },
    data: {
      name, category, department,
      description: body.description?.trim() || null,
      price, currency: body.currency?.trim() || "AUD",
      available: body.available !== false, complimentary: !!body.complimentary,
      sortOrder: Number(body.sortOrder) || 0,
    },
  });

  return NextResponse.json({ ok: true });
}
