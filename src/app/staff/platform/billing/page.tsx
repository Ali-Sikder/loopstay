import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getStaffSession, canAccessPlatform } from "@/lib/staff-session";
import { SUBSCRIPTION_STATUS_LABEL, SUBSCRIPTION_STATUS_BADGE } from "@/lib/subscriptions";
import { INVOICE_STATUS_LABEL, formatCurrency } from "@/lib/billing";
import { BILLING_QUERY_OPEN_STATUSES } from "@/lib/billing";

export default async function BillingOverviewPage() {
  const session = await getStaffSession();
  if (!session) redirect("/staff/login");
  if (!canAccessPlatform(session.role)) redirect("/staff/dashboard");

  const [subscriptions, overdueInvoices, sentInvoices, openQueryCount, mrrAgg] = await Promise.all([
    prisma.hotelSubscription.findMany({ include: { hotel: { select: { id: true, name: true } } }, orderBy: { createdAt: "desc" } }),
    prisma.invoice.findMany({ where: { status: "OVERDUE" }, include: { hotel: { select: { name: true } } } }),
    prisma.invoice.count({ where: { status: "SENT" } }),
    prisma.billingQuery.count({ where: { status: { in: BILLING_QUERY_OPEN_STATUSES } } }),
    prisma.hotelSubscription.aggregate({ where: { status: "ACTIVE" }, _sum: { monthlyPrice: true } }),
  ]);

  return (
    <main className="mx-auto max-w-3xl px-6 py-10">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold">Billing overview</h1>
        <p className="text-sm text-slate-500">Roll-up across subscriptions, invoices, and billing queries.</p>
      </div>

      <div className="mb-6 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-slate-200 bg-slate-200 sm:grid-cols-4">
        <div className="bg-white p-4">
          <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">Active MRR</dt>
          <dd className="mt-1 text-lg font-semibold text-slate-800">{formatCurrency(mrrAgg._sum.monthlyPrice ?? 0, "AUD")}</dd>
        </div>
        <div className="bg-white p-4">
          <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">Overdue invoices</dt>
          <dd className="mt-1 text-lg font-semibold text-slate-800">{overdueInvoices.length}</dd>
        </div>
        <div className="bg-white p-4">
          <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">Sent (unpaid)</dt>
          <dd className="mt-1 text-lg font-semibold text-slate-800">{sentInvoices}</dd>
        </div>
        <div className="bg-white p-4">
          <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">Open billing queries</dt>
          <dd className="mt-1 text-lg font-semibold text-slate-800">{openQueryCount}</dd>
        </div>
      </div>

      <div className="mb-6 flex gap-3 text-sm">
        <Link href="/staff/platform/invoices" className="rounded-lg border border-slate-300 px-3 py-2 font-medium text-slate-600 hover:border-slate-400">Invoices</Link>
        <Link href="/staff/platform/billing-queries" className="rounded-lg border border-slate-300 px-3 py-2 font-medium text-slate-600 hover:border-slate-400">Billing queries</Link>
      </div>

      <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">Subscriptions</h2>
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs font-medium uppercase tracking-wide text-slate-500">
            <tr><th className="px-4 py-3">Hotel</th><th className="px-4 py-3">Plan</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Monthly</th></tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {subscriptions.map((s) => (
              <tr key={s.id}>
                <td className="px-4 py-3"><Link href={`/staff/platform/hotels/${s.hotel.id}`} className="text-brand hover:underline">{s.hotel.name}</Link></td>
                <td className="px-4 py-3 text-slate-600">{s.planName || "—"}</td>
                <td className="px-4 py-3">
                  {s.status ? (
                    <span className={`inline-block rounded-full border px-2 py-0.5 text-xs font-medium ${SUBSCRIPTION_STATUS_BADGE[s.status]}`}>
                      {SUBSCRIPTION_STATUS_LABEL[s.status]}
                    </span>
                  ) : "—"}
                </td>
                <td className="px-4 py-3 text-slate-600">{s.monthlyPrice != null ? formatCurrency(s.monthlyPrice, "AUD") : "—"}</td>
              </tr>
            ))}
            {subscriptions.length === 0 ? <tr><td colSpan={4} className="px-4 py-6 text-center text-slate-400">No subscriptions yet.</td></tr> : null}
          </tbody>
        </table>
      </div>

      {overdueInvoices.length > 0 ? (
        <>
          <h2 className="mb-3 mt-6 text-sm font-semibold uppercase tracking-wide text-slate-500">Overdue invoices</h2>
          <ul className="space-y-2">
            {overdueInvoices.map((inv) => (
              <li key={inv.id} className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm">
                <Link href={`/staff/platform/invoices/${inv.id}`} className="font-medium text-red-700 hover:underline">{inv.invoiceNumber}</Link>
                {" — "}{inv.hotel.name} — {formatCurrency(inv.amount, inv.currency)} ({INVOICE_STATUS_LABEL[inv.status]})
              </li>
            ))}
          </ul>
        </>
      ) : null}
    </main>
  );
}
