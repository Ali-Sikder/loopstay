import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getGuestSession } from "@/lib/guest-session";
import { CATEGORY_LABEL, FEEDBACK_STATUS_LABEL, FEEDBACK_STATUS_BADGE, ratingStars } from "@/lib/feedback";
import { formatDateTime } from "@/lib/requests";
import Badge from "@/components/ui/Badge";
import GuestPageHeader from "../../GuestPageHeader";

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
    <main className="mx-auto min-h-screen max-w-md px-4 py-6 sm:px-5">
      <GuestPageHeader
        backHref={`/g/${params.hotelSlug}/feedback`}
        backLabel="Back to feedback"
        title="Your feedback"
      />

      <div className="mt-4 rounded-2xl border border-mist bg-white p-4 shadow-card">
        <div className="flex items-start justify-between gap-2">
          <p className="text-xl text-amber-500">{ratingStars(feedback.rating)}</p>
          <Badge tone={FEEDBACK_STATUS_BADGE[feedback.status]}>{FEEDBACK_STATUS_LABEL[feedback.status]}</Badge>
        </div>
        <p className="mt-1 text-xs text-slate-500">
          {CATEGORY_LABEL[feedback.category]} · {formatDateTime(feedback.createdAt)}
        </p>
      </div>

      <section className="mt-5 space-y-3">
        {feedback.messages.map((m) => {
          const fromGuest = m.author === "GUEST";
          return (
            <div key={m.id} className={fromGuest ? "flex justify-end" : "flex justify-start"}>
              <div
                className={`max-w-[85%] px-4 py-2.5 text-sm ${
                  fromGuest
                    ? "rounded-2xl rounded-br-md bg-brand text-white"
                    : "rounded-2xl rounded-bl-md border border-mist bg-white text-slate-700"
                }`}
              >
                <p className="whitespace-pre-wrap">{m.body}</p>
                <p className={`mt-1 text-[11px] ${fromGuest ? "text-white/70" : "text-slate-400"}`}>
                  {fromGuest ? "You" : m.authorName} · {formatDateTime(m.createdAt)}
                </p>
              </div>
            </div>
          );
        })}
      </section>
    </main>
  );
}
