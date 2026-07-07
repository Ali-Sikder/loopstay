import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getGuestSession } from "@/lib/guest-session";
import { REQUEST_TYPES, REQUEST_PRIORITIES, TYPE_LABEL } from "@/lib/requests";
type RequestType = string;
type RequestPriority = string;

export async function POST(req: Request) {
  const session = await getGuestSession();
  if (!session) return NextResponse.json({ error: "Session expired. Please sign in again." }, { status: 401 });

  const hotel = await prisma.hotel.findUnique({ where: { id: session.hotelId }, select: { featureGuestRequestsEnabled: true } });
  if (!hotel?.featureGuestRequestsEnabled) return NextResponse.json({ error: "Requests are not available for this hotel." }, { status: 403 });

  let body: { type?: string; priority?: string; message?: string };
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Invalid request." }, { status: 400 }); }

  const type = body.type as RequestType;
  const priority = (body.priority as RequestPriority) || "NORMAL";
  const message = body.message?.trim();

  if (!type || !REQUEST_TYPES.includes(type)) return NextResponse.json({ error: "Please choose a request type." }, { status: 400 });
  if (!REQUEST_PRIORITIES.includes(priority)) return NextResponse.json({ error: "Invalid priority." }, { status: 400 });
  if (!message) return NextResponse.json({ error: "Please describe your request." }, { status: 400 });

  const request = await prisma.$transaction(async (tx) => {
    const created = await tx.guestRequest.create({
      data: {
        hotelId: session.hotelId, stayId: session.stayId, guestProfileId: session.guestProfileId,
        type, priority, status: "NEW",
        messages: { create: { author: "GUEST", authorName: session.guestName, body: message, internal: false } },
      },
    });
    await tx.stayActivity.create({
      data: { stayId: session.stayId, type: "REQUEST_CREATED", message: `${TYPE_LABEL[type]} request created`, actor: session.guestName },
    });
    return created;
  });

  return NextResponse.json({ id: request.id });
}
