import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getGuestSession } from "@/lib/guest-session";
import { CATEGORY_LABEL, FEEDBACK_STATUS_LABEL, FEEDBACK_STATUS_BADGE, ratingStars } from "@/lib/feedback";
import { formatDateTime } from "@/lib/requests";
import Badge from "@/components/ui/Badge";

export default async function GuestFeedbackDetail(
  props: {
    params: Promise<{ hotelSlug: string; feedbackId: string }>;
  }
) {
  const params = await props.params;
  const session = await getGuestSession();
  if (!session || session.hotelSlug !== params.hotelSlug) {
    redirect(`/g/${params.hotelSlug}`);
  }

  const feedback = await prisma.guestFeedback.findFirst({
    where: { id: params.feedbackId, stayId: session.stayId },
    include: { messages: { where: { internal: false }, orderBy: { createdAt: "asc" } } },
  });
  if (!feedback) notFound();

  return (
    <main className="mx-auto min-h-screen max-w-md px-4 py-8 sm:px-5">
      <Link href={`/g/${params.hotelSlug}/feedback`} className="text-sm text-brand hover:underline">
        ← Back to feedback
      </Link>

      <div className="mt-4 flex items-start justify-between">
        <div>
          <h1 className="text-xl font-semibold text-amber-500">{ratingStars(feedback.rating)}</h1>
          <p className="mt-1 text-sm text-slate-500">{CATEGORY_LABEL[feedback.category]} · {formatDateTime(feedback.createdAt)}</p>
        </div>
        <Badge tone={FEEDBACK_STATUS_BADGE[feedback.status]}>{FEEDBACK_STATUS_LABEL[feedback.status]}</Badge>
      </div>

      <section className="mt-6 space-y-3">
        {feedback.messages.map((m) => {
          const fromGuest = m.author === "GUEST";
          return (
            <div key={m.id} className={fromGuest ? "flex justify-start" : "flex justify-end"}>
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm ${
                  fromGuest ? "border border-slate-200 bg-white text-slate-800" : "bg-brand text-white"
                }`}
              >
                <p>{m.body}</p>
                <p className={`mt-1 text-[11px] ${fromGuest ? "text-slate-400" : "text-white/70"}`}>
                  {m.authorName}{fromGuest ? " (you)" : ""} · {formatDateTime(m.createdAt)}
                </p>
              </div>
            </div>
          );
        })}
      </section>
    </main>
  );
}
