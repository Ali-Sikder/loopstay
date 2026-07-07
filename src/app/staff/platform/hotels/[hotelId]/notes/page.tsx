import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getStaffSession, canAccessPlatform } from "@/lib/staff-session";
import { CRM_NOTE_TYPE_LABEL, formatDate } from "@/lib/crm";
import NewNoteForm from "./NewNoteForm";

export default async function HotelNotesPage({ params }: { params: { hotelId: string } }) {
  const session = await getStaffSession();
  if (!session) redirect("/staff/login");
  if (!canAccessPlatform(session.role)) redirect("/staff/dashboard");

  const hotel = await prisma.hotel.findUnique({
    where: { id: params.hotelId },
    include: { crmNotes: { orderBy: { createdAt: "desc" } } },
  });
  if (!hotel) notFound();

  return (
    <main className="mx-auto max-w-2xl px-6 py-10">
      <div className="mb-6">
        <Link href={`/staff/platform/hotels/${hotel.id}`} className="text-sm text-brand hover:underline">← {hotel.name}</Link>
        <h1 className="mt-2 text-2xl font-semibold">Notes &amp; follow-ups</h1>
      </div>

      <div className="mb-6">
        <NewNoteForm hotelId={hotel.id} />
      </div>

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
        {hotel.crmNotes.length === 0 ? <p className="text-sm text-slate-500">No notes yet.</p> : null}
      </ul>
    </main>
  );
}
