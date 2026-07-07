import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getGuestSession } from "@/lib/guest-session";
import { FEEDBACK_CATEGORIES, CATEGORY_LABEL } from "@/lib/feedback";
type FeedbackCategory = string;

export async function POST(req: Request) {
  const session = await getGuestSession();
  if (!session) return NextResponse.json({ error: "Session expired. Please sign in again." }, { status: 401 });

  const hotel = await prisma.hotel.findUnique({ where: { id: session.hotelId }, select: { featureFeedbackEnabled: true } });
  if (!hotel?.featureFeedbackEnabled) return NextResponse.json({ error: "Feedback is not available for this hotel." }, { status: 403 });

  let body: { rating?: number; category?: string; message?: string };
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Invalid request." }, { status: 400 }); }

  const rating = Number(body.rating);
  const category = (body.category as FeedbackCategory) || "GENERAL";
  const message = body.message?.trim();

  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return NextResponse.json({ error: "Please choose a rating from 1 to 5." }, { status: 400 });
  }
  if (!FEEDBACK_CATEGORIES.includes(category)) return NextResponse.json({ error: "Invalid category." }, { status: 400 });
  if (!message) return NextResponse.json({ error: "Please describe your feedback." }, { status: 400 });

  const feedback = await prisma.$transaction(async (tx) => {
    const created = await tx.guestFeedback.create({
      data: {
        hotelId: session.hotelId, stayId: session.stayId, guestProfileId: session.guestProfileId,
        rating, category, status: "NEW",
        messages: { create: { author: "GUEST", authorName: session.guestName, body: message, internal: false } },
      },
    });
    await tx.stayActivity.create({
      data: {
        stayId: session.stayId, type: "FEEDBACK_SUBMITTED",
        message: `${CATEGORY_LABEL[category]} feedback submitted (${rating}/5)`, actor: session.guestName,
      },
    });
    return created;
  });

  return NextResponse.json({ id: feedback.id });
}
