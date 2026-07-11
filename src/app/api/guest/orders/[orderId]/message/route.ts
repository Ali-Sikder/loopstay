import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getGuestSession } from "@/lib/guest-session";

export async function POST(req: Request, props: { params: Promise<{ orderId: string }> }) {
  const params = await props.params;
  const session = await getGuestSession();
  if (!session) return NextResponse.json({ error: "Session expired." }, { status: 401 });

  let body: { message?: string };
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Invalid request." }, { status: 400 }); }
  const message = body.message?.trim();
  if (!message) return NextResponse.json({ error: "Message is required." }, { status: 400 });

  // Guests may only post to their own stay's orders.
  const order = await prisma.guestOrder.findFirst({ where: { id: params.orderId, stayId: session.stayId }, select: { id: true } });
  if (!order) return NextResponse.json({ error: "Order not found." }, { status: 404 });

  await prisma.guestOrderMessage.create({
    data: { orderId: order.id, author: "GUEST", authorName: session.guestName, body: message, internal: false },
  });
  await prisma.guestOrder.update({ where: { id: order.id }, data: { updatedAt: new Date() } });

  return NextResponse.json({ ok: true });
}
