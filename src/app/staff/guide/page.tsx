import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getStaffSession, canViewContent, canEditContent } from "@/lib/staff-session";
import { GUIDE_CATEGORY_LABEL } from "@/lib/guide";
import PageHeader from "@/components/ui/PageHeader";
import Badge from "@/components/ui/Badge";
import EmptyState from "@/components/ui/EmptyState";
import { BookIcon } from "@/components/ui/Icon";
import NewGuideItemForm from "./NewGuideItemForm";

export default async function StaffGuidePage() {
  const session = await getStaffSession();
  if (!session) redirect("/staff/login");
  if (!canViewContent(session.role)) {
    return (
      <div>
        <PageHeader title="Guide" />
        <EmptyState title="No access" description={`Your role (${session.role}) does not have access to the hotel guide.`} />
      </div>
    );
  }

  const editable = canEditContent(session.role);
  const items = await prisma.guideItem.findMany({
    where: { hotelId: session.hotelId },
    orderBy: [{ category: "asc" }, { sortOrder: "asc" }, { title: "asc" }],
  });

  return (
    <div>
      <PageHeader title="Hotel guide" description="Guest-facing guide items shown in the guest portal once published." />

      {editable ? (
        <div className="mb-6">
          <NewGuideItemForm />
        </div>
      ) : (
        <p className="mb-6 text-sm text-slate-500">Your role ({session.role}) can view guide items but not edit them.</p>
      )}

      {items.length === 0 ? (
        <EmptyState icon={<BookIcon />} title="No guide items yet" />
      ) : (
        <ul className="space-y-2">
          {items.map((item) => {
            const row = (
              <div className="flex items-center justify-between rounded-2xl border border-mist bg-white p-4 shadow-card transition hover:-translate-y-0.5 hover:border-forest-300 hover:shadow-lift">
                <div>
                  <p className="font-medium">{item.title}</p>
                  <p className="mt-1 text-sm text-slate-500">{GUIDE_CATEGORY_LABEL[item.category]}</p>
                </div>
                <Badge tone={item.published ? "emerald" : "slate"}>{item.published ? "Published" : "Draft"}</Badge>
              </div>
            );
            return (
              <li key={item.id}>
                {editable ? <Link href={`/staff/guide/${item.id}`}>{row}</Link> : row}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
