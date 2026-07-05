import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getStaffSession, canViewStays } from "@/lib/staff-session";
import { stayAccess, ACCESS_BADGE, ACCESS_LABEL, formatDate, type StayAccess } from "@/lib/stays";
import StaffLogout from "./StaffLogout";

type Row = { id: string; guestName: string; returning: boolean; roomNumber: string; checkOutAt: Date; checkedOutAt: Date | null; access: StayAccess };

function StayList({ rows, empty }: { rows: Row[]; empty: string }) {
  if (rows.length === 0) return <p className="rounded-xl border border-dashed border-slate-200 bg-white p-4 text-sm text-slate-400">{empty}</p>;
  return (
    <ul className="space-y-2">
      {rows.map((r) => (
        <li key={r.id}>
          <Link href={`/staff/stays/${r.id}`} className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 transition hover:border-slate-300 hover:shadow-sm">
            <div>
              <p className="font-medium">{r.guestName}
                {r.returning ? <span className="ml-2 rounded-full bg-brand/10 px-2 py-0.5 text-xs font-medium text-brand">Returning</span> : null}</p>
              <p className="text-sm text-slate-500">Room {r.roomNumber} · out {formatDate(r.checkOutAt)}</p>
            </div>
            <span className={`rounded-full border px-2.5 py-1 text-xs font-medium ${ACCESS_BADGE[r.access]}`}>{ACCESS_LABEL[r.access]}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default async function StaysPage() {
  const session = await getStaffSession();
  if (!session) redirect("/staff/login");
  if (!canViewStays(session.role)) return (
    <main className="mx-auto max-w-2xl px-6 py-16"><h1 className="text-xl font-semibold">Stays</h1>
      <p className="mt-2 text-sm text-slate-600">Your role ({session.role}) does not have access to stays.</p></main>
  );
  const stays = await prisma.stay.findMany({ where: { hotelId: session.hotelId }, include: { guestProfile: true, room: true }, orderBy: { checkOutAt: "asc" } });
  const now = new Date();
  const rows: Row[] = stays.map((s) => ({
    id: s.id, guestName: s.guestProfile.name, returning: s.guestProfile.totalStays > 1,
    roomNumber: s.room.number, checkOutAt: s.checkOutAt, checkedOutAt: s.checkedOutAt, access: stayAccess(s.status, s.checkOutAt, now),
  }));
  const active = rows.filter((r) => r.access === "ACTIVE");
  const due = rows.filter((r) => r.access === "DUE");
  const past = rows.filter((r) => r.access === "CHECKED_OUT").sort((a, b) => (b.checkedOutAt?.getTime() ?? 0) - (a.checkedOutAt?.getTime() ?? 0));
  return (
    <main className="mx-auto max-w-2xl px-6 py-10">
      <div className="mb-8 flex items-center justify-between">
        <div><h1 className="text-2xl font-semibold">Stays</h1><p className="text-sm text-slate-500">Signed in as {session.name}</p></div>
        <div className="flex items-center gap-4">
          <Link href="/staff/requests" className="text-sm font-medium text-brand hover:underline">Requests</Link>
          <Link href="/staff/checkin" className="rounded-lg bg-brand px-3 py-2 text-sm font-medium text-white hover:opacity-90">+ Check-in</Link>
          <StaffLogout />
        </div>
      </div>
      <section className="mb-8"><h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-amber-600">Due checkouts ({due.length})</h2><StayList rows={due} empty="No checkouts due today." /></section>
      <section className="mb-8"><h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-emerald-600">In-house ({active.length})</h2><StayList rows={active} empty="No active stays." /></section>
      <section><h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">Past stays ({past.length})</h2><StayList rows={past} empty="No past stays yet." /></section>
    </main>
  );
}
