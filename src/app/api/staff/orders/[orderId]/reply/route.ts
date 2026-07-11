import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getStaffSession, canViewOrders, canActOnOrder } from "@/lib/staff-session";

export async function POST(req: Request, props: { params: Promise<{ orderId: string }> }) {
  const params = await props.params;
  const session = await getStaffSession();
  if (!session) return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  if (!canViewOrders(session.role)) return NextResponse.json({ error: "Not permitted." }, { status: 403 });

  let body: { message?: string };
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Invalid request." }, { status: 400 }); }
  const message = body.message?.trim();
  if (!message) return NextResponse.json({ error: "Reply is required." }, { status: 400 });

  const order = await prisma.guestOrder.findFirst({
    where: { id: params.orderId, hotelId: session.hotelId },
    include: { lines: { select: { department: true } } },
  });
  if (!order) return NextResponse.json({ error: "Order not found." }, { status: 404 });
  if (!canActOnOrder(session.role, order.lines.map((l) => l.department))) {
    return NextResponse.json({ error: "Not permitted for this order." }, { status: 403 });
  }

  await prisma.$transaction(async (tx) => {
    await tx.guestOrderMessage.create({
      data: { orderId: order.id, author: "STAFF", authorName: session.name, body: message, internal: false },
    });
    // A staff reply on a brand-new order moves it into accepted.
    await tx.guestOrder.update({
      where: { id: order.id },
      data: { status: order.status === "NEW" ? "ACCEPTED" : order.status, updatedAt: new Date() },
    });
    await tx.stayActivity.create({
      data: { stayId: order.stayId, type: "ORDER_REPLY", message: "Staff replied to an order", actor: session.name },
    });
  });

  return NextResponse.json({ ok: true });
}
