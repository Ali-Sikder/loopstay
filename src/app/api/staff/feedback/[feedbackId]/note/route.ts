import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getStaffSession, canViewFeedback } from "@/lib/staff-session";

export async function POST(req: Request, props: { params: Promise<{ feedbackId: string }> }) {
  const params = await props.params;
  const session = await getStaffSession();
  if (!session) return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  if (!canViewFeedback(session.role)) return NextResponse.json({ error: "Not permitted." }, { status: 403 });

  let body: { message?: string };
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Invalid request." }, { status: 400 }); }
  const message = body.message?.trim();
  if (!message) return NextResponse.json({ error: "Note is required." }, { status: 400 });

  const feedback = await prisma.guestFeedback.findFirst({ where: { id: params.feedbackId, hotelId: session.hotelId } });
  if (!feedback) return NextResponse.json({ error: "Feedback not found." }, { status: 404 });

  // Internal notes are staff-only and never surfaced to the guest.
  await prisma.feedbackMessage.create({
    data: { feedbackId: feedback.id, author: "STAFF", authorName: session.name, body: message, internal: true },
  });
  await prisma.guestFeedback.update({ where: { id: feedback.id }, data: { updatedAt: new Date() } });

  return NextResponse.json({ ok: true });
}
