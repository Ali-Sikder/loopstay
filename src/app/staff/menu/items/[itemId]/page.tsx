import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getStaffSession, canViewContent, canEditContent } from "@/lib/staff-session";
import { MENU_CATEGORY_LABEL, ORDER_DEPARTMENT_LABEL } from "@/lib/orders";
import { formatCurrency } from "@/lib/billing";
import MenuItemForm, { MenuItemValues } from "./MenuItemForm";

export default async function StaffMenuItemDetail({ params }: { params: { itemId: string } }) {
  const session = await getStaffSession();
  if (!session) redirect("/staff/login");
  if (!canViewContent(session.role)) {
    return (
      <main className="mx-auto max-w-2xl px-6 py-16">
        <p className="text-sm text-slate-600">Your role ({session.role}) does not have access to the menu.</p>
      </main>
    );
  }

  const item = await prisma.menuItem.findFirst({ where: { id: params.itemId, hotelId: session.hotelId } });
  if (!item) notFound();

  const values: MenuItemValues = {
    name: item.name, category: item.category, department: item.department,
    description: item.description ?? "", price: item.price.toString(),
    complimentary: item.complimentary, available: item.available, imageUrl: item.imageUrl,
  };

  return (
    <main className="mx-auto max-w-xl px-6 py-10">
      <Link href="/staff/menu" className="text-sm text-brand hover:underline">← Back to menu</Link>
      <h1 className="mt-4 mb-6 text-2xl font-semibold">{item.name}</h1>

      {canEditContent(session.role) ? (
        <MenuItemForm itemId={item.id} item={values} />
      ) : (
        <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">Your role ({session.role}) can view this item but not edit it.</p>
          {item.imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={item.imageUrl} alt="" className="h-24 w-24 rounded object-cover" />
          ) : null}
          <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
            {MENU_CATEGORY_LABEL[item.category]} · {ORDER_DEPARTMENT_LABEL[item.department]}
          </p>
          <p className="text-sm text-slate-700 whitespace-pre-wrap">{item.description}</p>
          <p className="text-sm font-medium text-slate-800">{item.complimentary ? "Free" : formatCurrency(item.price, item.currency)}</p>
          <p className="text-xs text-slate-400">{item.available ? "Available" : "Unavailable"}</p>
        </div>
      )}
    </main>
  );
}
