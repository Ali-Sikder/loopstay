import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getStaffSession, canViewStays } from "@/lib/staff-session";
import { stayAccess, ACCESS_BADGE, ACCESS_LABEL, formatDate, type StayAccess } from "@/lib/stays";
import PageHeader from "@/components/ui/PageHeader";
import Badge from "@/components/ui/Badge";
import EmptyState from "@/components/ui/EmptyState";
import { BedIcon } from "@/components/ui/Icon";

type Row = { id: string; guestName: string; returning: boolean; roomNumber: string; checkOutAt: Date; checkedOutAt: Date | null; access: StayAccess };

function StayList({ rows, empty }: { rows: Row[]; empty: string }) {
  if (rows.length === 0) return <EmptyState icon={<BedIcon />} title={empty} />;
  return (
    <ul className="space-y-2">
      {rows.map((r) => (
        <li key={r.id}>
          <Link href={`/staff/stays/${r.id}`} className="flex items-center justify-between rounded-2xl border border-mist bg-white p-4 shadow-card transition hover:-translate-y-0.5 hover:border-forest-300 hover:shadow-lift">
            <div>
              <p className="font-medium">{r.guestName}
                {r.returning ? <span className="ml-2 rounded-full bg-brand/10 px-2 py-0.5 text-xs font-medium text-brand">Returning</span> : null}</p>
              <p className="text-sm text-slate-500">Room {r.roomNumber} · out {formatDate(r.checkOutAt)}</p>
            </div>
            <Badge tone={ACCESS_BADGE[r.access]}>{ACCESS_LABEL[r.access]}</Badge>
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
    <div><PageHeader title="Stays" /><EmptyState title="No access" description={`Your role (${session.role}) does not have access to stays.`} /></div>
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
    <div>
      <PageHeader title="Stays" description="Guest stays for your hotel." />
      <div className="space-y-8">
        <section><h2 className="mb-3 text-xs font-bold uppercase tracking-[0.12em] text-amber-700">Due checkouts ({due.length})</h2><StayList rows={due} empty="No checkouts due today." /></section>
        <section><h2 className="mb-3 text-xs font-bold uppercase tracking-[0.12em] text-emerald-600">In-house ({active.length})</h2><StayList rows={active} empty="No active stays." /></section>
        <section><h2 className="mb-3 text-xs font-bold uppercase tracking-[0.12em] text-slate-500">Past stays ({past.length})</h2><StayList rows={past} empty="No past stays yet." /></section>
      </div>
    </div>
  );
}
