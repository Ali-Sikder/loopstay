import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getStaffSession, canViewContent, canEditContent } from "@/lib/staff-session";
import { MENU_CATEGORY_LABEL, ORDER_DEPARTMENT_LABEL } from "@/lib/orders";
import { formatCurrency } from "@/lib/billing";
import PageHeader from "@/components/ui/PageHeader";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import MenuItemForm, { MenuItemValues } from "./MenuItemForm";

export default async function StaffMenuItemDetail(props: { params: Promise<{ itemId: string }> }) {
  const params = await props.params;
  const session = await getStaffSession();
  if (!session) redirect("/staff/login");
  if (!canViewContent(session.role)) {
    return <div><p className="text-sm text-slate-600">Your role ({session.role}) does not have access to the menu.</p></div>;
  }

  const item = await prisma.menuItem.findFirst({ where: { id: params.itemId, hotelId: session.hotelId } });
  if (!item) notFound();

  const values: MenuItemValues = {
    name: item.name, category: item.category, department: item.department,
    description: item.description ?? "", price: item.price.toString(),
    complimentary: item.complimentary, available: item.available, imageUrl: item.imageUrl,
  };

  return (
    <div className="max-w-xl">
      <PageHeader title={item.name} back={{ href: "/staff/menu", label: "Menu" }} />
      {canEditContent(session.role) ? (
        <MenuItemForm itemId={item.id} item={values} />
      ) : (
        <Card>
          <div className="space-y-3">
            <p className="text-sm text-slate-500">Your role ({session.role}) can view this item but not edit it.</p>
            {item.imageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              (<img src={item.imageUrl} alt="" className="h-24 w-24 rounded object-cover" />)
            ) : null}
            <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
              {MENU_CATEGORY_LABEL[item.category]} · {ORDER_DEPARTMENT_LABEL[item.department]}
            </p>
            <p className="text-sm text-slate-700 whitespace-pre-wrap">{item.description}</p>
            <p className="text-sm font-medium text-slate-800">{item.complimentary ? "Free" : formatCurrency(item.price, item.currency)}</p>
            <Badge tone={item.available ? "emerald" : "slate"}>{item.available ? "Available" : "Unavailable"}</Badge>
          </div>
        </Card>
      )}
    </div>
  );
}
