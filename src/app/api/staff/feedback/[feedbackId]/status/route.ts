import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getStaffSession, canViewFeedback } from "@/lib/staff-session";
import { FEEDBACK_STATUSES, FEEDBACK_STATUS_LABEL } from "@/lib/feedback";
type FeedbackStatus = string;

export async function POST(req: Request, props: { params: Promise<{ feedbackId: string }> }) {
  const params = await props.params;
  const session = await getStaffSession();
  if (!session) return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  if (!canViewFeedback(session.role)) return NextResponse.json({ error: "Not permitted." }, { status: 403 });

  let body: { status?: string };
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Invalid request." }, { status: 400 }); }
  const status = body.status as FeedbackStatus | undefined;
  if (!status || !FEEDBACK_STATUSES.includes(status)) return NextResponse.json({ error: "Invalid status." }, { status: 400 });

  const feedback = await prisma.guestFeedback.findFirst({ where: { id: params.feedbackId, hotelId: session.hotelId } });
  if (!feedback) return NextResponse.json({ error: "Feedback not found." }, { status: 404 });

  const statusChanged = status !== feedback.status;

  await prisma.$transaction(async (tx) => {
    await tx.guestFeedback.update({ where: { id: feedback.id }, data: { status, updatedAt: new Date() } });
    if (statusChanged) {
      await tx.stayActivity.create({
        data: {
          stayId: feedback.stayId, type: "FEEDBACK_STATUS",
          message: `Feedback status set to ${FEEDBACK_STATUS_LABEL[status]}`, actor: session.name,
        },
      });
    }
  });

  return NextResponse.json({ ok: true });
}
