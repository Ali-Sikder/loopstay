import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getStaffSession, canViewContent, canEditContent } from "@/lib/staff-session";
import { GUIDE_CATEGORY_LABEL } from "@/lib/guide";
import GuideItemForm from "./GuideItemForm";

export default async function StaffGuideItemDetail({ params }: { params: { itemId: string } }) {
  const session = await getStaffSession();
  if (!session) redirect("/staff/login");
  if (!canViewContent(session.role)) {
    return (
      <main className="mx-auto max-w-2xl px-6 py-16">
        <p className="text-sm text-slate-600">Your role ({session.role}) does not have access to the hotel guide.</p>
      </main>
    );
  }

  const item = await prisma.guideItem.findFirst({ where: { id: params.itemId, hotelId: session.hotelId } });
  if (!item) notFound();

  return (
    <main className="mx-auto max-w-2xl px-6 py-10">
      <Link href="/staff/guide" className="text-sm text-brand hover:underline">
        ← Back to guide
      </Link>
      <h1 className="mt-4 mb-6 text-2xl font-semibold">{item.title}</h1>

      {canEditContent(session.role) ? (
        <GuideItemForm
          itemId={item.id}
          item={{ title: item.title, category: item.category, body: item.body, published: item.published }}
        />
      ) : (
        <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">Your role ({session.role}) can view this item but not edit it.</p>
          <p className="text-xs font-medium uppercase tracking-wide text-slate-400">{GUIDE_CATEGORY_LABEL[item.category]}</p>
          <p className="text-sm text-slate-700 whitespace-pre-wrap">{item.body}</p>
          <p className="text-xs text-slate-400">{item.published ? "Published" : "Draft"}</p>
        </div>
      )}
    </main>
  );
}
