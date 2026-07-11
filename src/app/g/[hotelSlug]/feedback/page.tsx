import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getGuestSession } from "@/lib/guest-session";
import { CATEGORY_LABEL, FEEDBACK_STATUS_LABEL, FEEDBACK_STATUS_BADGE, ratingStars } from "@/lib/feedback";
import { formatDateTime } from "@/lib/requests";
import Badge from "@/components/ui/Badge";
import EmptyState from "@/components/ui/EmptyState";
import { StarIcon } from "@/components/ui/Icon";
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
      <main className="mx-auto min-h-screen max-w-md px-4 py-8 sm:px-5">
        <Link href={`/g/${params.hotelSlug}/portal`} className="text-sm text-brand hover:underline">← Back to portal</Link>
        <h1 className="mt-3 text-xl font-semibold">Feedback</h1>
        <div className="mt-6"><EmptyState title="Feedback isn't available for this hotel." /></div>
      </main>
    );
  }

  const feedback = await prisma.guestFeedback.findMany({
    where: { stayId: session.stayId },
    orderBy: { createdAt: "desc" },
  });

  return (
    <main className="mx-auto min-h-screen max-w-md px-4 py-8 sm:px-5">
      <Link href={`/g/${params.hotelSlug}/portal`} className="text-sm text-brand hover:underline">
        ← Back to portal
      </Link>
      <h1 className="mt-3 text-xl font-semibold">Feedback</h1>
      <p className="text-sm text-slate-500">Room {session.roomNumber}</p>

      <section className="mt-6">
        <NewFeedbackForm hotelSlug={params.hotelSlug} startOpen={searchParams.new === "1"} />
      </section>

      <section className="mt-6">
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">Your feedback</h2>
        {feedback.length === 0 ? (
          <EmptyState icon={<StarIcon />} title="You haven't shared any feedback yet." />
        ) : (
          <ul className="space-y-2">
            {feedback.map((f) => (
              <li key={f.id}>
                <Link
                  href={`/g/${params.hotelSlug}/feedback/${f.id}`}
                  className="block rounded-xl border border-slate-200 bg-white p-4 transition hover:border-slate-300 hover:shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-amber-500">{ratingStars(f.rating)}</span>
                    <Badge tone={FEEDBACK_STATUS_BADGE[f.status]}>{FEEDBACK_STATUS_LABEL[f.status]}</Badge>
                  </div>
                  <div className="mt-1 flex items-center gap-2 text-xs text-slate-400">
                    <span>{CATEGORY_LABEL[f.category]}</span>
                    <span>{formatDateTime(f.createdAt)}</span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
