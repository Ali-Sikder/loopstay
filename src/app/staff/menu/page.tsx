import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getStaffSession, canViewContent, canEditContent } from "@/lib/staff-session";
import { MENU_CATEGORY_LABEL, ORDER_DEPARTMENT_LABEL } from "@/lib/orders";
import { formatCurrency } from "@/lib/billing";
import PageHeader from "@/components/ui/PageHeader";
import Badge from "@/components/ui/Badge";
import EmptyState from "@/components/ui/EmptyState";
import { buttonClasses } from "@/components/ui/Button";
import { UtensilsIcon } from "@/components/ui/Icon";

export default async function StaffMenuPage() {
  const session = await getStaffSession();
  if (!session) redirect("/staff/login");
  if (!canViewContent(session.role)) {
    return (
      <div>
        <PageHeader title="Menu" />
        <EmptyState title="No access" description={`Your role (${session.role}) does not have access to the menu.`} />
      </div>
    );
  }

  const editable = canEditContent(session.role);
  const items = await prisma.menuItem.findMany({
    where: { hotelId: session.hotelId },
    orderBy: [{ category: "asc" }, { sortOrder: "asc" }, { name: "asc" }],
  });

  return (
    <div>
      <PageHeader
        title="Menu"
        description="Room service, minibar, and amenity items available to guests."
        action={editable ? <Link href="/staff/menu/items/new" className={buttonClasses("primary")}>+ New item</Link> : undefined}
      />

      {!editable ? <p className="mb-6 text-sm text-slate-500">Your role ({session.role}) can view the menu but not edit it.</p> : null}

      {items.length === 0 ? (
        <EmptyState icon={<UtensilsIcon />} title="No menu items yet" />
      ) : (
        <ul className="space-y-2">
          {items.map((item) => {
            const row = (
              <div className="flex items-center justify-between rounded-2xl border border-mist bg-white p-4 shadow-card transition hover:-translate-y-0.5 hover:border-forest-300 hover:shadow-lift">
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
                  <Badge tone={item.available ? "emerald" : "slate"}>{item.available ? "Available" : "Unavailable"}</Badge>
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
    </div>
  );
}
