import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getGuestSession } from "@/lib/guest-session";
import { CATEGORY_LABEL, FEEDBACK_STATUS_LABEL, FEEDBACK_STATUS_BADGE, ratingStars } from "@/lib/feedback";
import { formatDateTime } from "@/lib/requests";
import Badge from "@/components/ui/Badge";
import EmptyState from "@/components/ui/EmptyState";
import { StarIcon, ChevronRightIcon } from "@/components/ui/Icon";
import GuestPageHeader from "../GuestPageHeader";
import NewFeedbackForm from "./NewFeedbackForm";

export default async function GuestFeedbackPage(
  props: {
    params: Promise<{ hotelSlug: string }>;
    searchParams: Promise<{ new?: string }>;
  }
) {
  const searchParams = await props.searchParams;
  const params = await props.params;
  const session = await getGuestSession();
  if (!session || session.hotelSlug !== params.hotelSlug) {
    redirect(`/g/${params.hotelSlug}`);
  }

  const hotel = await prisma.hotel.findUnique({ where: { slug: session.hotelSlug }, select: { featureFeedbackEnabled: true } });
  if (!hotel?.featureFeedbackEnabled) {
    return (
      <main className="mx-auto min-h-screen max-w-md px-4 py-6 sm:px-5">
        <GuestPageHeader backHref={`/g/${params.hotelSlug}/portal`} backLabel="Back to portal" title="Feedback" />
        <div className="mt-6"><EmptyState title="Feedback isn't available for this hotel." /></div>
      </main>
    );
  }

  const feedback = await prisma.guestFeedback.findMany({
    where: { stayId: session.stayId },
    orderBy: { createdAt: "desc" },
  });

  return (
    <main className="mx-auto min-h-screen max-w-md px-4 py-6 sm:px-5">
      <GuestPageHeader
        backHref={`/g/${params.hotelSlug}/portal`}
        backLabel="Back to portal"
        title="Feedback"
        subtitle={`Room ${session.roomNumber}`}
      />

      <p className="mt-4 rounded-2xl bg-mint/60 p-4 text-sm leading-relaxed text-slate-700">
        Your feedback goes privately to the hotel team — it&rsquo;s not a public review.
        Share it while you&rsquo;re still here and they can put things right during your stay.
      </p>

      <section className="mt-5">
        <NewFeedbackForm hotelSlug={params.hotelSlug} startOpen={searchParams.new === "1"} />
      </section>

      <section className="mt-7">
        <h2 className="mb-3 text-[11px] font-bold uppercase tracking-[0.14em] text-slate-500">Your feedback</h2>
        {feedback.length === 0 ? (
          <EmptyState
            icon={<StarIcon />}
            title="You haven't shared any feedback yet."
            description="Anything the team should know — good or bad? They read every note."
          />
        ) : (
          <ul className="space-y-2.5">
            {feedback.map((f) => (
              <li key={f.id}>
                <Link
                  href={`/g/${params.hotelSlug}/feedback/${f.id}`}
                  className="flex items-center gap-3 rounded-2xl border border-mist bg-white p-4 shadow-card transition hover:-translate-y-0.5 hover:border-forest-300 hover:shadow-lift"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium text-amber-500">{ratingStars(f.rating)}</span>
                      <Badge tone={FEEDBACK_STATUS_BADGE[f.status]}>{FEEDBACK_STATUS_LABEL[f.status]}</Badge>
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                      {CATEGORY_LABEL[f.category]} · {formatDateTime(f.createdAt)}
                    </p>
                  </div>
                  <ChevronRightIcon className="shrink-0 text-slate-400" />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
