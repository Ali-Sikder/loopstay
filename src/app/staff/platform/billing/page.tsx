import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getStaffSession, canAccessPlatform } from "@/lib/staff-session";
import { SUBSCRIPTION_STATUS_LABEL, SUBSCRIPTION_STATUS_BADGE } from "@/lib/subscriptions";
import { INVOICE_STATUS_LABEL, formatCurrency, BILLING_QUERY_OPEN_STATUSES } from "@/lib/billing";
import PageHeader from "@/components/ui/PageHeader";
import Card from "@/components/ui/Card";
import StatCard from "@/components/ui/StatCard";
import Badge from "@/components/ui/Badge";
import { buttonClasses } from "@/components/ui/Button";
import { Table, Thead, Tbody, Tr, Th, Td } from "@/components/ui/Table";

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
    <div>
      <PageHeader eyebrow="Platform Admin" title="Billing overview" description="Roll-up across subscriptions, invoices, and billing queries." />

      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard label="Active MRR" value={formatCurrency(mrrAgg._sum.monthlyPrice ?? 0, "AUD")} tone="emerald" />
        <StatCard label="Overdue invoices" value={overdueInvoices.length} tone="red" />
        <StatCard label="Sent (unpaid)" value={sentInvoices} tone="amber" />
        <StatCard label="Open billing queries" value={openQueryCount} tone="sky" />
      </div>

      <div className="mb-6 flex gap-2">
        <Link href="/staff/platform/invoices" className={buttonClasses("secondary", "sm")}>Invoices</Link>
        <Link href="/staff/platform/billing-queries" className={buttonClasses("secondary", "sm")}>Billing queries</Link>
      </div>

      <div className="mb-6">
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">Subscriptions</h2>
        <Table>
          <Thead>
            <tr><Th>Hotel</Th><Th>Plan</Th><Th>Status</Th><Th>Monthly</Th></tr>
          </Thead>
          <Tbody>
            {subscriptions.map((s) => (
              <Tr key={s.id}>
                <Td><Link href={`/staff/platform/hotels/${s.hotel.id}`} className="text-brand hover:underline">{s.hotel.name}</Link></Td>
                <Td className="text-slate-600">{s.planName || "—"}</Td>
                <Td>{s.status ? <Badge tone={SUBSCRIPTION_STATUS_BADGE[s.status]}>{SUBSCRIPTION_STATUS_LABEL[s.status]}</Badge> : "—"}</Td>
                <Td className="text-slate-600">{s.monthlyPrice != null ? formatCurrency(s.monthlyPrice, "AUD") : "—"}</Td>
              </Tr>
            ))}
            {subscriptions.length === 0 ? <tr><td colSpan={4} className="px-4 py-6 text-center text-slate-400">No subscriptions yet.</td></tr> : null}
          </Tbody>
        </Table>
      </div>

      {overdueInvoices.length > 0 ? (
        <Card title="Overdue invoices">
          <ul className="space-y-2">
            {overdueInvoices.map((inv) => (
              <li key={inv.id} className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm">
                <Link href={`/staff/platform/invoices/${inv.id}`} className="font-medium text-red-700 hover:underline">{inv.invoiceNumber}</Link>
                {" — "}{inv.hotel.name} — {formatCurrency(inv.amount, inv.currency)} ({INVOICE_STATUS_LABEL[inv.status]})
              </li>
            ))}
          </ul>
        </Card>
      ) : null}
    </div>
  );
}
