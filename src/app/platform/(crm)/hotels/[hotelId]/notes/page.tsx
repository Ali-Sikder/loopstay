import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getPlatformSession } from "@/lib/platform-session";
import { CRM_NOTE_TYPE_LABEL, formatDate } from "@/lib/crm";
import PageHeader from "@/components/ui/PageHeader";
import EmptyState from "@/components/ui/EmptyState";
import { InboxIcon } from "@/components/ui/Icon";
import NewNoteForm from "./NewNoteForm";

export default async function HotelNotesPage(props: { params: Promise<{ hotelId: string }> }) {
  const params = await props.params;
  const session = await getPlatformSession();
  if (!session) redirect("/platform/login");

  const hotel = await prisma.hotel.findUnique({
    where: { id: params.hotelId },
    include: { crmNotes: { orderBy: { createdAt: "desc" } } },
  });
  if (!hotel) notFound();

  return (
    <div>
      <PageHeader
        eyebrow="Platform Admin"
        title={`${hotel.name} · Notes & follow-ups`}
        back={{ href: `/platform/hotels/${hotel.id}`, label: hotel.name }}
      />

      <div className="mb-6">
        <NewNoteForm hotelId={hotel.id} />
      </div>

      {hotel.crmNotes.length === 0 ? (
        <EmptyState icon={<InboxIcon />} title="No notes yet" description="Add a CRM note or follow-up above." />
      ) : (
        <ul className="space-y-3">
          {hotel.crmNotes.map((n) => (
            <li key={n.id} className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>{CRM_NOTE_TYPE_LABEL[n.noteType] || n.noteType} · {n.createdByName} · {formatDate(n.createdAt)}</span>
                {n.followUpAt ? <span className="text-amber-600">Follow up {formatDate(n.followUpAt)}</span> : null}
              </div>
              <p className="mt-2 text-sm text-slate-700">{n.body}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
