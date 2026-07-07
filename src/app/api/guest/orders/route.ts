import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getGuestSession } from "@/lib/guest-session";
import { PAYMENT_METHODS } from "@/lib/orders";

type LineInput = { menuItemId?: string; quantity?: number };

export async function POST(req: Request) {
  const session = await getGuestSession();
  if (!session) return NextResponse.json({ error: "Session expired. Please sign in again." }, { status: 401 });

  const hotel = await prisma.hotel.findUnique({ where: { id: session.hotelId }, select: { featureGuestOrderingEnabled: true } });
  if (!hotel?.featureGuestOrderingEnabled) return NextResponse.json({ error: "Ordering is not available for this hotel." }, { status: 403 });

  let body: { lines?: LineInput[]; paymentMethod?: string; instructions?: string };
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Invalid request." }, { status: 400 }); }

  const paymentMethod = body.paymentMethod || "CHARGE_TO_ROOM";
  if (!PAYMENT_METHODS.includes(paymentMethod)) return NextResponse.json({ error: "Invalid payment method." }, { status: 400 });

  const rawLines = Array.isArray(body.lines) ? body.lines : [];
  const requestedLines = rawLines
    .map((l) => ({ menuItemId: l.menuItemId, quantity: Math.floor(Number(l.quantity)) }))
    .filter((l): l is { menuItemId: string; quantity: number } => !!l.menuItemId && Number.isFinite(l.quantity) && l.quantity > 0);
  if (requestedLines.length === 0) return NextResponse.json({ error: "Add at least one item to your order." }, { status: 400 });

  const menuItemIds = requestedLines.map((l) => l.menuItemId);
  const menuItems = await prisma.menuItem.findMany({
    where: { id: { in: menuItemIds }, hotelId: session.hotelId, available: true },
  });
  const menuItemById = new Map(menuItems.map((m) => [m.id, m]));

  const lines = requestedLines.map((l) => {
    const item = menuItemById.get(l.menuItemId);
    if (!item) return null;
    return {
      menuItemId: item.id, itemName: item.name, department: item.department,
      unitPrice: item.price, currency: item.currency, quantity: l.quantity, lineTotal: item.price * l.quantity,
    };
  });
  if (lines.some((l) => l === null)) {
    return NextResponse.json({ error: "One or more items are no longer available. Please refresh and try again." }, { status: 400 });
  }
  const validLines = lines as NonNullable<(typeof lines)[number]>[];

  const totalAmount = validLines.reduce((sum, l) => sum + l.lineTotal, 0);
  const currency = validLines[0]?.currency || "AUD";

  const order = await prisma.$transaction(async (tx) => {
    const created = await tx.guestOrder.create({
      data: {
        hotelId: session.hotelId, stayId: session.stayId, guestProfileId: session.guestProfileId,
        status: "NEW", paymentMethod, instructions: body.instructions?.trim() || null,
        totalAmount, currency,
        lines: { create: validLines },
      },
    });
    await tx.stayActivity.create({
      data: { stayId: session.stayId, type: "ORDER_CREATED", message: "Guest order placed", actor: session.guestName },
    });
    return created;
  });

  return NextResponse.json({ id: order.id });
}
