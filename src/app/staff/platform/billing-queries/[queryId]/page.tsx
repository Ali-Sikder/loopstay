import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getStaffSession, canAccessPlatform } from "@/lib/staff-session";
import { BILLING_QUERY_CATEGORY_LABEL, formatCurrency } from "@/lib/billing";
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
    <main className="mx-auto max-w-2xl px-6 py-10">
      <div className="mb-6">
        <Link href="/staff/platform/billing-queries" className="text-sm text-brand hover:underline">← Billing queries</Link>
        <h1 className="mt-2 text-2xl font-semibold">{query.title}</h1>
        <p className="text-sm text-slate-500">
          <Link href={`/staff/platform/hotels/${query.hotel.id}`} className="hover:underline">{query.hotel.name}</Link>
          {" · "}{BILLING_QUERY_CATEGORY_LABEL[query.category] || query.category}
          {query.amount != null ? ` · ${formatCurrency(query.amount, "AUD")}` : ""}
        </p>
      </div>
      <BillingQueryForm queryId={query.id} query={values} />
    </main>
  );
}
