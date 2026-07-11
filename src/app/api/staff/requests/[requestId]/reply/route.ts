import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getStaffSession, canViewRequests, canActOnRequest } from "@/lib/staff-session";

export async function POST(req: Request, props: { params: Promise<{ requestId: string }> }) {
  const params = await props.params;
  const session = await getStaffSession();
  if (!session) return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  if (!canViewRequests(session.role)) return NextResponse.json({ error: "Not permitted." }, { status: 403 });

  let body: { message?: string };
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Invalid request." }, { status: 400 }); }
  const message = body.message?.trim();
  if (!message) return NextResponse.json({ error: "Reply is required." }, { status: 400 });

  const request = await prisma.guestRequest.findFirst({ where: { id: params.requestId, hotelId: session.hotelId } });
  if (!request) return NextResponse.json({ error: "Request not found." }, { status: 404 });
  if (!canActOnRequest(session.role, request.type)) return NextResponse.json({ error: "Not permitted for this request type." }, { status: 403 });

  await prisma.$transaction(async (tx) => {
    await tx.requestMessage.create({
      data: { requestId: request.id, author: "STAFF", authorName: session.name, body: message, internal: false },
    });
    // A staff reply on a brand-new request moves it into progress.
    await tx.guestRequest.update({
      where: { id: request.id },
      data: { status: request.status === "NEW" ? "IN_PROGRESS" : request.status, updatedAt: new Date() },
    });
    await tx.stayActivity.create({
      data: { stayId: request.stayId, type: "REQUEST_REPLY", message: "Staff replied to a request", actor: session.name },
    });
  });

  return NextResponse.json({ ok: true });
}
