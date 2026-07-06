import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getStaffSession, canViewContent, canEditContent } from "@/lib/staff-session";
import { GUIDE_CATEGORY_LABEL } from "@/lib/guide";
import NewGuideItemForm from "./NewGuideItemForm";

export default async function StaffGuidePage() {
  const session = await getStaffSession();
  if (!session) redirect("/staff/login");
  if (!canViewContent(session.role)) {
    return (
      <main className="mx-auto max-w-2xl px-6 py-16">
        <h1 className="text-xl font-semibold">Guide</h1>
        <p className="mt-2 text-sm text-slate-600">Your role ({session.role}) does not have access to the hotel guide.</p>
      </main>
    );
  }

  const editable = canEditContent(session.role);
  const items = await prisma.guideItem.findMany({
    where: { hotelId: session.hotelId },
    orderBy: [{ category: "asc" }, { sortOrder: "asc" }, { title: "asc" }],
  });

  return (
    <main className="mx-auto max-w-2xl px-6 py-10">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold">Hotel guide</h1>
        <p className="text-sm text-slate-500">Guest-facing guide items shown in the guest portal once published.</p>
      </div>

      {editable ? (
        <section className="mb-8">
          <NewGuideItemForm />
        </section>
      ) : (
        <p className="mb-8 text-sm text-slate-500">Your role ({session.role}) can view guide items but not edit them.</p>
      )}

      {items.length === 0 ? (
        <p className="rounded-xl border border-dashed border-slate-200 bg-white p-4 text-sm text-slate-400">No guide items yet.</p>
      ) : (
        <ul className="space-y-2">
          {items.map((item) => (
            <li key={item.id}>
              {editable ? (
                <Link
                  href={`/staff/guide/${item.id}`}
                  className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 transition hover:border-slate-300 hover:shadow-sm"
                >
                  <div>
                    <p className="font-medium">{item.title}</p>
                    <p className="mt-1 text-sm text-slate-500">{GUIDE_CATEGORY_LABEL[item.category]}</p>
                  </div>
                  <span
                    className={`rounded-full border px-2.5 py-1 text-xs font-medium ${
                      item.published ? "border-emerald-200 bg-emerald-50 text-emerald-700" : "border-slate-200 bg-slate-100 text-slate-600"
                    }`}
                  >
                    {item.published ? "Published" : "Draft"}
                  </span>
                </Link>
              ) : (
                <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4">
                  <div>
                    <p className="font-medium">{item.title}</p>
                    <p className="mt-1 text-sm text-slate-500">{GUIDE_CATEGORY_LABEL[item.category]}</p>
                  </div>
                  <span
                    className={`rounded-full border px-2.5 py-1 text-xs font-medium ${
                      item.published ? "border-emerald-200 bg-emerald-50 text-emerald-700" : "border-slate-200 bg-slate-100 text-slate-600"
                    }`}
                  >
                    {item.published ? "Published" : "Draft"}
                  </span>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
