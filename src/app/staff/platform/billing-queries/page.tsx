import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getStaffSession, canAccessPlatform } from "@/lib/staff-session";
import { BILLING_QUERY_STATUS_LABEL, BILLING_QUERY_STATUS_BADGE, BILLING_QUERY_PRIORITY_LABEL } from "@/lib/billing";
import NewBillingQueryForm from "./NewBillingQueryForm";

export default async function BillingQueriesPage() {
  const session = await getStaffSession();
  if (!session) redirect("/staff/login");
  if (!canAccessPlatform(session.role)) redirect("/staff/dashboard");

  const [queries, hotels] = await Promise.all([
    prisma.billingQuery.findMany({ orderBy: { createdAt: "desc" }, include: { hotel: { select: { name: true } } } }),
    prisma.hotel.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);

  return (
    <main className="mx-auto max-w-3xl px-6 py-10">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold">Billing queries</h1>
        <p className="text-sm text-slate-500">Payment and billing questions from hotel customers.</p>
      </div>

      <div className="mb-6">
        <NewBillingQueryForm hotels={hotels} />
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs font-medium uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3">Title</th><th className="px-4 py-3">Hotel</th>
              <th className="px-4 py-3">Priority</th><th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {queries.map((q) => (
              <tr key={q.id} className="hover:bg-slate-50">
                <td className="px-4 py-3">
                  <Link href={`/staff/platform/billing-queries/${q.id}`} className="font-medium text-brand hover:underline">{q.title}</Link>
                </td>
                <td className="px-4 py-3 text-slate-600">{q.hotel.name}</td>
                <td className="px-4 py-3 text-slate-600">{BILLING_QUERY_PRIORITY_LABEL[q.priority] || q.priority}</td>
                <td className="px-4 py-3">
                  <span className={`inline-block rounded-full border px-2 py-0.5 text-xs font-medium ${BILLING_QUERY_STATUS_BADGE[q.status]}`}>
                    {BILLING_QUERY_STATUS_LABEL[q.status] || q.status}
                  </span>
                </td>
              </tr>
            ))}
            {queries.length === 0 ? <tr><td colSpan={4} className="px-4 py-6 text-center text-slate-400">No billing queries yet.</td></tr> : null}
          </tbody>
        </table>
      </div>
    </main>
  );
}
