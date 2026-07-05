import Link from "next/link";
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
import GuestReplyForm from "./GuestReplyForm";

export default async function GuestRequestThread({
  params,
}: {
  params: { hotelSlug: string; requestId: string };
}) {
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

  return (
    <main className="mx-auto min-h-screen max-w-md px-5 py-8">
      <Link href={`/g/${params.hotelSlug}/requests`} className="text-sm text-brand hover:underline">
        ← All requests
      </Link>

      <div className="mt-3 flex items-center justify-between">
        <h1 className="text-xl font-semibold">{TYPE_LABEL[request.type]}</h1>
        <span className={`rounded-full border px-2 py-0.5 text-xs font-medium ${STATUS_BADGE[request.status]}`}>
          {STATUS_LABEL[request.status]}
        </span>
      </div>
      <div className="mt-1 flex items-center gap-2 text-xs text-slate-400">
        <span className={`rounded-full border px-1.5 py-0.5 font-medium ${PRIORITY_BADGE[request.priority]}`}>
          {PRIORITY_LABEL[request.priority]}
        </span>
        <span>{formatDateTime(request.createdAt)}</span>
      </div>

      <section className="mt-6 space-y-3">
        {request.messages.map((m) => {
          const fromGuest = m.author === "GUEST";
          return (
            <div key={m.id} className={fromGuest ? "flex justify-end" : "flex justify-start"}>
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm ${
                  fromGuest ? "bg-brand text-white" : "border border-slate-200 bg-white text-slate-800"
                }`}
              >
                <p>{m.body}</p>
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
          <p className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-center text-sm text-slate-500">
            This request is {STATUS_LABEL[request.status].toLowerCase()}.
          </p>
        ) : null}
        <div className="mt-3">
          <GuestReplyForm requestId={request.id} />
        </div>
      </section>
    </main>
  );
}
