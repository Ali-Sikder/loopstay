import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getStaffSession, canViewContent, canEditContent } from "@/lib/staff-session";
import { GUIDE_CATEGORY_LABEL } from "@/lib/guide";
import PageHeader from "@/components/ui/PageHeader";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import GuideItemForm from "./GuideItemForm";

export default async function StaffGuideItemDetail(props: { params: Promise<{ itemId: string }> }) {
  const params = await props.params;
  const session = await getStaffSession();
  if (!session) redirect("/staff/login");
  if (!canViewContent(session.role)) {
    return <div><p className="text-sm text-slate-600">Your role ({session.role}) does not have access to the hotel guide.</p></div>;
  }

  const item = await prisma.guideItem.findFirst({ where: { id: params.itemId, hotelId: session.hotelId } });
  if (!item) notFound();

  return (
    <div className="max-w-xl">
      <PageHeader title={item.title} back={{ href: "/staff/guide", label: "Guide" }} />

      {canEditContent(session.role) ? (
        <GuideItemForm
          itemId={item.id}
          item={{ title: item.title, category: item.category, body: item.body, published: item.published }}
        />
      ) : (
        <Card>
          <div className="space-y-3">
            <p className="text-sm text-slate-500">Your role ({session.role}) can view this item but not edit it.</p>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-400">{GUIDE_CATEGORY_LABEL[item.category]}</p>
            <p className="text-sm text-slate-700 whitespace-pre-wrap">{item.body}</p>
            <Badge tone={item.published ? "emerald" : "slate"}>{item.published ? "Published" : "Draft"}</Badge>
          </div>
        </Card>
      )}
    </div>
  );
}
