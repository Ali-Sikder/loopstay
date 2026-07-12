import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getGuestSession } from "@/lib/guest-session";
import {
  TYPE_LABEL,
  STATUS_LABEL,
  STATUS_BADGE,
  PRIORITY_LABEL,
  PRIORITY_BADGE,
  formatDateTime,
} from "@/lib/requests";
import Badge from "@/components/ui/Badge";
import { CheckIcon } from "@/components/ui/Icon";
import GuestPageHeader from "../../GuestPageHeader";
import GuestReplyForm from "./GuestReplyForm";

// Guest-facing status journey: Received → In progress → Resolved.
function StatusTimeline({ status }: { status: string }) {
  const steps = [
    { label: "Received", reached: true },
    { label: "In progress", reached: status !== "NEW" },
    { label: "Resolved", reached: status === "COMPLETED" || status === "CLOSED" },
  ];
  const lastReached = steps.reduce((acc, s, i) => (s.reached ? i : acc), 0);

  return (
    <ol className="mt-4 flex items-center gap-0 rounded-2xl border border-mist bg-white px-4 py-3.5" aria-label="Request status">
      {steps.map((step, i) => (
        <li key={step.label} className={`flex items-center ${i > 0 ? "flex-1" : ""}`}>
          {i > 0 ? (
            <span aria-hidden className={`mx-2 h-0.5 flex-1 rounded ${step.reached ? "bg-emerald-400" : "bg-slate-200"}`} />
          ) : null}
          <span className="flex flex-col items-center gap-1">
            <span
              aria-hidden
              className={`flex h-6 w-6 items-center justify-center rounded-full text-white ${
                step.reached ? "bg-emerald-500" : "border-2 border-slate-200 bg-white"
              }`}
            >
              {step.reached ? <CheckIcon width={13} height={13} /> : null}
            </span>
            <span
              className={`whitespace-nowrap text-[11px] font-semibold ${
                i === lastReached ? "text-ink" : step.reached ? "text-slate-500" : "text-slate-400"
              }`}
            >
              {step.label}
            </span>
          </span>
        </li>
      ))}
    </ol>
  );
}

export default async function GuestRequestThread(
  props: {
    params: Promise<{ hotelSlug: string; requestId: string }>;
    searchParams: Promise<{ sent?: string }>;
  }
) {
  const params = await props.params;
  const searchParams = await props.searchParams;
  const session = await getGuestSession();
  if (!session || session.hotelSlug !== params.hotelSlug) {
    redirect(`/g/${params.hotelSlug}`);
  }

  const request = await prisma.guestRequest.findFirst({
    where: { id: params.requestId, stayId: session.stayId },
    include: {
      // Guests never see staff-only internal notes.
      messages: { where: { internal: false }, orderBy: { createdAt: "asc" } },
    },
  });
  if (!request) notFound();

  const closed = request.status === "COMPLETED" || request.status === "CLOSED";
  const justSent = searchParams.sent === "1";

  return (
    <main className="mx-auto min-h-screen max-w-md px-4 py-6 sm:px-5">
      <GuestPageHeader
        backHref={`/g/${params.hotelSlug}/requests`}
        backLabel="All requests"
        title={TYPE_LABEL[request.type]}
      />
      <div className="mt-2 flex items-center gap-2 text-xs text-slate-500">
        <Badge tone={STATUS_BADGE[request.status]}>{STATUS_LABEL[request.status]}</Badge>
        <Badge tone={PRIORITY_BADGE[request.priority]}>{PRIORITY_LABEL[request.priority]}</Badge>
        <span>{formatDateTime(request.createdAt)}</span>
      </div>

      {justSent ? (
        <div className="mt-4 flex items-start gap-3 rounded-2xl bg-mint/70 p-4" role="status">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-white">
            <CheckIcon width={15} height={15} />
          </span>
          <div>
            <p className="text-sm font-semibold text-ink">We&rsquo;ve got it</p>
            <p className="mt-0.5 text-xs text-slate-600">
              Your request has been sent to the right team. Updates will appear here.
            </p>
          </div>
        </div>
      ) : null}

      <StatusTimeline status={request.status} />

      <section className="mt-6 space-y-3">
        {request.messages.map((m) => {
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

      <section className="mt-6">
        {closed ? (
          <p className="rounded-2xl border border-mist bg-cream p-3 text-center text-sm text-slate-600">
            This request is {STATUS_LABEL[request.status].toLowerCase()}. Need anything else? Send a new request any time.
          </p>
        ) : null}
        <div className="mt-3">
          <GuestReplyForm requestId={request.id} />
        </div>
      </section>
    </main>
  );
}
