import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getStaffSession, canAccessPlatform } from "@/lib/staff-session";
import { HOTEL_STATUS_LABEL, HOTEL_STATUS_BADGE, ACCOUNT_HEALTH_LABEL, ACCOUNT_HEALTH_BADGE } from "@/lib/crm";

export default async function PlatformHotelsPage() {
  const session = await getStaffSession();
  if (!session) redirect("/staff/login");
  if (!canAccessPlatform(session.role)) redirect("/staff/dashboard");

  const hotels = await prisma.hotel.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      _count: { select: { rooms: true, staff: true } },
      subscription: { select: { planName: true, status: true } },
    },
  });

  return (
    <main className="mx-auto max-w-4xl px-6 py-10">
      <div className="mb-8 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Hotels</h1>
          <p className="text-sm text-slate-500">All hotel customers on the platform.</p>
        </div>
        <Link href="/staff/platform/hotels/new"
          className="whitespace-nowrap rounded-lg bg-brand px-4 py-2.5 text-sm font-medium text-white transition hover:opacity-90">
          + New hotel
        </Link>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs font-medium uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3">Hotel</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Health</th>
              <th className="px-4 py-3">Plan</th>
              <th className="px-4 py-3">Rooms</th>
              <th className="px-4 py-3">Staff</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {hotels.map((h) => (
              <tr key={h.id} className="hover:bg-slate-50">
                <td className="px-4 py-3">
                  <Link href={`/staff/platform/hotels/${h.id}`} className="font-medium text-brand hover:underline">
                    {h.name}
                  </Link>
                  <p className="text-xs text-slate-400">/g/{h.slug}</p>
                </td>
                <td className="px-4 py-3">
                  {h.status ? (
                    <span className={`inline-block rounded-full border px-2 py-0.5 text-xs font-medium ${HOTEL_STATUS_BADGE[h.status]}`}>
                      {HOTEL_STATUS_LABEL[h.status]}
                    </span>
                  ) : <span className="text-slate-400">—</span>}
                </td>
                <td className="px-4 py-3">
                  {h.accountHealth ? (
                    <span className={`inline-block rounded-full border px-2 py-0.5 text-xs font-medium ${ACCOUNT_HEALTH_BADGE[h.accountHealth]}`}>
                      {ACCOUNT_HEALTH_LABEL[h.accountHealth]}
                    </span>
                  ) : <span className="text-slate-400">—</span>}
                </td>
                <td className="px-4 py-3 text-slate-600">{h.subscription?.planName || "—"}</td>
                <td className="px-4 py-3 text-slate-600">{h._count.rooms}</td>
                <td className="px-4 py-3 text-slate-600">{h._count.staff}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
