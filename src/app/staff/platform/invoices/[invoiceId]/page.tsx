import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getStaffSession, canAccessPlatform } from "@/lib/staff-session";
import PageHeader from "@/components/ui/PageHeader";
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
    <div className="max-w-xl">
      <PageHeader
        eyebrow="Platform Admin"
        title={invoice.invoiceNumber}
        description={invoice.hotel.name}
        back={{ href: "/staff/platform/invoices", label: "Invoices" }}
        action={<Link href={`/staff/platform/hotels/${invoice.hotel.id}`} className="text-sm text-brand hover:underline">View hotel</Link>}
      />
      <InvoiceForm invoiceId={invoice.id} invoice={values} />
    </div>
  );
}
