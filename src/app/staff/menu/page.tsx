import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getStaffSession, canViewContent, canEditContent } from "@/lib/staff-session";
import { MENU_CATEGORY_LABEL, ORDER_DEPARTMENT_LABEL } from "@/lib/orders";
import { formatCurrency } from "@/lib/billing";

export default async function StaffMenuPage() {
  const session = await getStaffSession();
  if (!session) redirect("/staff/login");
  if (!canViewContent(session.role)) {
    return (
      <main className="mx-auto max-w-2xl px-6 py-16">
        <h1 className="text-xl font-semibold">Menu</h1>
        <p className="mt-2 text-sm text-slate-600">Your role ({session.role}) does not have access to the menu.</p>
      </main>
    );
  }

  const editable = canEditContent(session.role);
  const items = await prisma.menuItem.findMany({
    where: { hotelId: session.hotelId },
    orderBy: [{ category: "asc" }, { sortOrder: "asc" }, { name: "asc" }],
  });

  return (
    <main className="mx-auto max-w-2xl px-6 py-10">
      <div className="mb-8 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Menu</h1>
          <p className="text-sm text-slate-500">Room service, minibar, and amenity items available to guests.</p>
        </div>
        {editable ? (
          <Link href="/staff/menu/items/new"
            className="whitespace-nowrap rounded-lg bg-brand px-4 py-2.5 text-sm font-medium text-white hover:opacity-90">
            + New item
          </Link>
        ) : null}
      </div>

      {!editable ? <p className="mb-6 text-sm text-slate-500">Your role ({session.role}) can view the menu but not edit it.</p> : null}

      {items.length === 0 ? (
        <p className="rounded-xl border border-dashed border-slate-200 bg-white p-4 text-sm text-slate-400">No menu items yet.</p>
      ) : (
        <ul className="space-y-2">
          {items.map((item) => {
            const row = (
              <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 transition hover:border-slate-300 hover:shadow-sm">
                <div className="flex items-center gap-3">
                  {item.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={item.imageUrl} alt="" className="h-10 w-10 rounded object-cover" />
                  ) : null}
                  <div>
                    <p className="font-medium">{item.name}</p>
                    <p className="mt-0.5 text-xs text-slate-400">
                      {MENU_CATEGORY_LABEL[item.category] || item.category} · {ORDER_DEPARTMENT_LABEL[item.department] || item.department}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-slate-700">
                    {item.complimentary ? "Free" : formatCurrency(item.price, item.currency)}
                  </span>
                  <span className={`rounded-full border px-2 py-0.5 text-xs font-medium ${item.available ? "border-emerald-200 bg-emerald-50 text-emerald-700" : "border-slate-200 bg-slate-100 text-slate-500"}`}>
                    {item.available ? "Available" : "Unavailable"}
                  </span>
                </div>
              </div>
            );
            return (
              <li key={item.id}>
                {editable ? <Link href={`/staff/menu/items/${item.id}`}>{row}</Link> : row}
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}
