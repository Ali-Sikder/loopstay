import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getGuestSession } from "@/lib/guest-session";

export async function POST(req: Request, props: { params: Promise<{ requestId: string }> }) {
  const params = await props.params;
  const session = await getGuestSession();
  if (!session) return NextResponse.json({ error: "Session expired." }, { status: 401 });

  let body: { message?: string };
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Invalid request." }, { status: 400 }); }
  const message = body.message?.trim();
  if (!message) return NextResponse.json({ error: "Message is required." }, { status: 400 });

  // Guests may only post to their own stay's requests.
  const request = await prisma.guestRequest.findFirst({ where: { id: params.requestId, stayId: session.stayId }, select: { id: true } });
  if (!request) return NextResponse.json({ error: "Request not found." }, { status: 404 });

  await prisma.requestMessage.create({
    data: { requestId: request.id, author: "GUEST", authorName: session.guestName, body: message, internal: false },
  });
  await prisma.guestRequest.update({ where: { id: request.id }, data: { updatedAt: new Date() } });

  return NextResponse.json({ ok: true });
}
