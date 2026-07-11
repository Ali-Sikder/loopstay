import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getStaffSession, canViewOrders, canActOnOrder } from "@/lib/staff-session";
import { ORDER_STATUSES, ORDER_STATUS_LABEL } from "@/lib/orders";

export async function POST(req: Request, props: { params: Promise<{ orderId: string }> }) {
  const params = await props.params;
  const session = await getStaffSession();
  if (!session) return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  if (!canViewOrders(session.role)) return NextResponse.json({ error: "Not permitted." }, { status: 403 });

  let body: { status?: string };
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Invalid request." }, { status: 400 }); }
  const status = body.status;
  if (!status || !ORDER_STATUSES.includes(status)) return NextResponse.json({ error: "Invalid status." }, { status: 400 });

  const order = await prisma.guestOrder.findFirst({
    where: { id: params.orderId, hotelId: session.hotelId },
    include: { lines: { select: { department: true } } },
  });
  if (!order) return NextResponse.json({ error: "Order not found." }, { status: 404 });
  if (!canActOnOrder(session.role, order.lines.map((l) => l.department))) {
    return NextResponse.json({ error: "Not permitted for this order." }, { status: 403 });
  }

  const statusChanged = status !== order.status;

  await prisma.$transaction(async (tx) => {
    await tx.guestOrder.update({ where: { id: order.id }, data: { status, updatedAt: new Date() } });
    if (statusChanged) {
      const completed = status === "COMPLETED";
      await tx.stayActivity.create({
        data: {
          stayId: order.stayId,
          type: completed ? "ORDER_COMPLETED" : "ORDER_STATUS",
          message: completed ? "Order marked completed" : `Order status set to ${ORDER_STATUS_LABEL[status]}`,
          actor: session.name,
        },
      });
    }
  });

  return NextResponse.json({ ok: true });
}
