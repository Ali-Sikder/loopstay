import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getStaffSession, canAccessPlatform } from "@/lib/staff-session";
import { INVOICE_STATUS_LABEL, INVOICE_STATUS_BADGE, formatCurrency } from "@/lib/billing";
import { formatDate } from "@/lib/crm";
import NewInvoiceForm from "./NewInvoiceForm";

export default async function InvoicesPage() {
  const session = await getStaffSession();
  if (!session) redirect("/staff/login");
  if (!canAccessPlatform(session.role)) redirect("/staff/dashboard");

  const [invoices, hotels] = await Promise.all([
    prisma.invoice.findMany({ orderBy: { createdAt: "desc" }, include: { hotel: { select: { name: true } } } }),
    prisma.hotel.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);

  return (
    <main className="mx-auto max-w-3xl px-6 py-10">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold">Invoices</h1>
        <p className="text-sm text-slate-500">Manual invoice tracking across all hotels.</p>
      </div>

      <div className="mb-6">
        <NewInvoiceForm hotels={hotels} />
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs font-medium uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3">Invoice</th><th className="px-4 py-3">Hotel</th>
              <th className="px-4 py-3">Amount</th><th className="px-4 py-3">Due</th><th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {invoices.map((inv) => (
              <tr key={inv.id} className="hover:bg-slate-50">
                <td className="px-4 py-3">
                  <Link href={`/staff/platform/invoices/${inv.id}`} className="font-medium text-brand hover:underline">{inv.invoiceNumber}</Link>
                </td>
                <td className="px-4 py-3 text-slate-600">{inv.hotel.name}</td>
                <td className="px-4 py-3 text-slate-600">{formatCurrency(inv.amount, inv.currency)}</td>
                <td className="px-4 py-3 text-slate-600">{inv.dueAt ? formatDate(inv.dueAt) : "—"}</td>
                <td className="px-4 py-3">
                  <span className={`inline-block rounded-full border px-2 py-0.5 text-xs font-medium ${INVOICE_STATUS_BADGE[inv.status]}`}>
                    {INVOICE_STATUS_LABEL[inv.status] || inv.status}
                  </span>
                </td>
              </tr>
            ))}
            {invoices.length === 0 ? <tr><td colSpan={5} className="px-4 py-6 text-center text-slate-400">No invoices yet.</td></tr> : null}
          </tbody>
        </table>
      </div>
    </main>
  );
}
