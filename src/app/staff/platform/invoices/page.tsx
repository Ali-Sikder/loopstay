import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getStaffSession, canAccessPlatform } from "@/lib/staff-session";
import { INVOICE_STATUS_LABEL, INVOICE_STATUS_BADGE, formatCurrency } from "@/lib/billing";
import { formatDate } from "@/lib/crm";
import PageHeader from "@/components/ui/PageHeader";
import Badge from "@/components/ui/Badge";
import { Table, Thead, Tbody, Tr, Th, Td } from "@/components/ui/Table";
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
    <div>
      <PageHeader eyebrow="Platform Admin" title="Invoices" description="Manual invoice tracking across all hotels." />

      <div className="mb-6">
        <NewInvoiceForm hotels={hotels} />
      </div>

      <Table>
        <Thead>
          <tr>
            <Th>Invoice</Th><Th>Hotel</Th><Th>Amount</Th><Th>Due</Th><Th>Status</Th>
          </tr>
        </Thead>
        <Tbody>
          {invoices.map((inv) => (
            <Tr key={inv.id}>
              <Td><Link href={`/staff/platform/invoices/${inv.id}`} className="font-medium text-brand hover:underline">{inv.invoiceNumber}</Link></Td>
              <Td className="text-slate-600">{inv.hotel.name}</Td>
              <Td className="text-slate-600">{formatCurrency(inv.amount, inv.currency)}</Td>
              <Td className="text-slate-600">{inv.dueAt ? formatDate(inv.dueAt) : "—"}</Td>
              <Td><Badge tone={INVOICE_STATUS_BADGE[inv.status]}>{INVOICE_STATUS_LABEL[inv.status] || inv.status}</Badge></Td>
            </Tr>
          ))}
          {invoices.length === 0 ? <tr><td colSpan={5} className="px-4 py-6 text-center text-slate-400">No invoices yet.</td></tr> : null}
        </Tbody>
      </Table>
    </div>
  );
}
