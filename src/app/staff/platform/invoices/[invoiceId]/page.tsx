import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getStaffSession, canAccessPlatform } from "@/lib/staff-session";
import InvoiceForm, { InvoiceValues } from "./InvoiceForm";

function toDateInputValue(date: Date | null): string {
  return date ? date.toISOString().slice(0, 10) : "";
}

export default async function InvoiceDetailPage({ params }: { params: { invoiceId: string } }) {
  const session = await getStaffSession();
  if (!session) redirect("/staff/login");
  if (!canAccessPlatform(session.role)) redirect("/staff/dashboard");

  const invoice = await prisma.invoice.findUnique({ where: { id: params.invoiceId }, include: { hotel: { select: { name: true, id: true } } } });
  if (!invoice) notFound();

  const values: InvoiceValues = {
    amount: invoice.amount.toString(), currency: invoice.currency,
    dueAt: toDateInputValue(invoice.dueAt), paidAt: toDateInputValue(invoice.paidAt),
    status: invoice.status, paymentMethodNote: invoice.paymentMethodNote ?? "", notes: invoice.notes ?? "",
  };

  return (
    <main className="mx-auto max-w-2xl px-6 py-10">
      <div className="mb-6">
        <Link href="/staff/platform/invoices" className="text-sm text-brand hover:underline">← Invoices</Link>
        <h1 className="mt-2 text-2xl font-semibold">{invoice.invoiceNumber}</h1>
        <p className="text-sm text-slate-500">
          <Link href={`/staff/platform/hotels/${invoice.hotel.id}`} className="hover:underline">{invoice.hotel.name}</Link>
        </p>
      </div>
      <InvoiceForm invoiceId={invoice.id} invoice={values} />
    </main>
  );
}
