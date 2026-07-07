import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getStaffSession, canAccessPlatform } from "@/lib/staff-session";
import { BILLING_QUERY_CATEGORY_LABEL, formatCurrency } from "@/lib/billing";
import PageHeader from "@/components/ui/PageHeader";
import BillingQueryForm, { BillingQueryValues } from "./BillingQueryForm";

function toDateInputValue(date: Date | null): string {
  return date ? date.toISOString().slice(0, 10) : "";
}

export default async function BillingQueryDetailPage({ params }: { params: { queryId: string } }) {
  const session = await getStaffSession();
  if (!session) redirect("/staff/login");
  if (!canAccessPlatform(session.role)) redirect("/staff/dashboard");

  const query = await prisma.billingQuery.findUnique({ where: { id: params.queryId }, include: { hotel: { select: { id: true, name: true } } } });
  if (!query) notFound();

  const values: BillingQueryValues = {
    status: query.status, priority: query.priority,
    followUpAt: toDateInputValue(query.followUpAt), internalNotes: query.internalNotes ?? "",
  };

  return (
    <div className="max-w-xl">
      <PageHeader
        eyebrow="Platform Admin"
        title={query.title}
        description={`${query.hotel.name} · ${BILLING_QUERY_CATEGORY_LABEL[query.category] || query.category}${query.amount != null ? ` · ${formatCurrency(query.amount, "AUD")}` : ""}`}
        back={{ href: "/staff/platform/billing-queries", label: "Billing queries" }}
        action={<Link href={`/staff/platform/hotels/${query.hotel.id}`} className="text-sm text-brand hover:underline">View hotel</Link>}
      />
      <BillingQueryForm queryId={query.id} query={values} />
    </div>
  );
}
