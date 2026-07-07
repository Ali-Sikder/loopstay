import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getStaffSession, canAccessPlatform } from "@/lib/staff-session";
import {
  TICKET_STATUSES, TICKET_STATUS_LABEL, TICKET_STATUS_BADGE,
  TICKET_CATEGORIES, TICKET_CATEGORY_LABEL, TICKET_PRIORITIES, TICKET_PRIORITY_LABEL,
} from "@/lib/tickets";

export default async function PlatformTicketsPage({
  searchParams,
}: {
  searchParams: { hotelId?: string; status?: string; category?: string; priority?: string };
}) {
  const session = await getStaffSession();
  if (!session) redirect("/staff/login");
  if (!canAccessPlatform(session.role)) redirect("/staff/dashboard");

  const where: Record<string, string> = {};
  if (searchParams.hotelId) where.hotelId = searchParams.hotelId;
  if (searchParams.status) where.status = searchParams.status;
  if (searchParams.category) where.category = searchParams.category;
  if (searchParams.priority) where.priority = searchParams.priority;

  const [tickets, hotels] = await Promise.all([
    prisma.supportTicket.findMany({ where, orderBy: { updatedAt: "desc" }, include: { hotel: { select: { name: true } } } }),
    prisma.hotel.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);

  function filterUrl(next: Partial<typeof searchParams>) {
    const merged = { ...searchParams, ...next };
    const qs = Object.entries(merged).filter(([, v]) => v).map(([k, v]) => `${k}=${encodeURIComponent(v!)}`).join("&");
    return `/staff/platform/tickets${qs ? `?${qs}` : ""}`;
  }

  return (
    <main className="mx-auto max-w-4xl px-6 py-10">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold">Support tickets</h1>
        <p className="text-sm text-slate-500">All support tickets from every hotel.</p>
      </div>

      <form className="mb-6 grid grid-cols-4 gap-3 rounded-xl border border-slate-200 bg-white p-4 text-sm" method="get">
        <select name="hotelId" defaultValue={searchParams.hotelId ?? ""} className="rounded-lg border border-slate-300 px-3 py-2">
          <option value="">All hotels</option>
          {hotels.map((h) => <option key={h.id} value={h.id}>{h.name}</option>)}
        </select>
        <select name="status" defaultValue={searchParams.status ?? ""} className="rounded-lg border border-slate-300 px-3 py-2">
          <option value="">All statuses</option>
          {TICKET_STATUSES.map((s) => <option key={s} value={s}>{TICKET_STATUS_LABEL[s]}</option>)}
        </select>
        <select name="category" defaultValue={searchParams.category ?? ""} className="rounded-lg border border-slate-300 px-3 py-2">
          <option value="">All categories</option>
          {TICKET_CATEGORIES.map((c) => <option key={c} value={c}>{TICKET_CATEGORY_LABEL[c]}</option>)}
        </select>
        <select name="priority" defaultValue={searchParams.priority ?? ""} className="rounded-lg border border-slate-300 px-3 py-2">
          <option value="">All priorities</option>
          {TICKET_PRIORITIES.map((p) => <option key={p} value={p}>{TICKET_PRIORITY_LABEL[p]}</option>)}
        </select>
        <button type="submit" className="col-span-4 rounded-lg bg-brand px-4 py-2 text-white">Filter</button>
      </form>

      {Object.values(searchParams).some(Boolean) ? (
        <p className="mb-4 text-xs text-slate-400"><Link href={filterUrl({ hotelId: undefined, status: undefined, category: undefined, priority: undefined })} className="hover:underline">Clear filters</Link></p>
      ) : null}

      <ul className="space-y-3">
        {tickets.map((t) => (
          <li key={t.id}>
            <Link href={`/staff/platform/tickets/${t.id}`}
              className="block rounded-xl border border-slate-200 bg-white p-4 transition hover:border-slate-300 hover:shadow-sm">
              <div className="flex items-center justify-between">
                <p className="font-medium">{t.title}</p>
                <span className={`inline-block rounded-full border px-2 py-0.5 text-xs font-medium ${TICKET_STATUS_BADGE[t.status]}`}>
                  {TICKET_STATUS_LABEL[t.status] || t.status}
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-400">
                {t.hotel.name} · {TICKET_CATEGORY_LABEL[t.category] || t.category} · {TICKET_PRIORITY_LABEL[t.priority] || t.priority} priority
              </p>
            </Link>
          </li>
        ))}
        {tickets.length === 0 ? <p className="text-sm text-slate-500">No tickets match this filter.</p> : null}
      </ul>
    </main>
  );
}
