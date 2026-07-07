import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getStaffSession, canAccessPlatform } from "@/lib/staff-session";
import { BILLING_QUERY_STATUS_LABEL, BILLING_QUERY_STATUS_BADGE, BILLING_QUERY_PRIORITY_LABEL } from "@/lib/billing";
import PageHeader from "@/components/ui/PageHeader";
import Badge from "@/components/ui/Badge";
import { Table, Thead, Tbody, Tr, Th, Td } from "@/components/ui/Table";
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
    <div>
      <PageHeader eyebrow="Platform Admin" title="Billing queries" description="Payment and billing questions from hotel customers." />

      <div className="mb-6">
        <NewBillingQueryForm hotels={hotels} />
      </div>

      <Table>
        <Thead>
          <tr>
            <Th>Title</Th><Th>Hotel</Th><Th>Priority</Th><Th>Status</Th>
          </tr>
        </Thead>
        <Tbody>
          {queries.map((q) => (
            <Tr key={q.id}>
              <Td><Link href={`/staff/platform/billing-queries/${q.id}`} className="font-medium text-brand hover:underline">{q.title}</Link></Td>
              <Td className="text-slate-600">{q.hotel.name}</Td>
              <Td className="text-slate-600">{BILLING_QUERY_PRIORITY_LABEL[q.priority] || q.priority}</Td>
              <Td><Badge tone={BILLING_QUERY_STATUS_BADGE[q.status]}>{BILLING_QUERY_STATUS_LABEL[q.status] || q.status}</Badge></Td>
            </Tr>
          ))}
          {queries.length === 0 ? <tr><td colSpan={4} className="px-4 py-6 text-center text-slate-400">No billing queries yet.</td></tr> : null}
        </Tbody>
      </Table>
    </div>
  );
}
