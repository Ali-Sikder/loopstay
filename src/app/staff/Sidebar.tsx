"use client";

import type { ComponentType, SVGProps } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  canViewStays, canViewRequests, canViewFeedback, canViewOrders, canViewContent, canCheckIn, canAccessPlatform,
} from "@/lib/permissions";
import {
  DashboardIcon, BedIcon, CheckSquareIcon, InboxIcon, StarIcon, BookIcon, ImageIcon, UtensilsIcon,
  ShoppingBagIcon, LifeBuoyIcon, BuildingIcon,
} from "@/components/ui/Icon";

type NavItem = { href: string; label: string; icon: ComponentType<SVGProps<SVGSVGElement>>; show: boolean };
type NavGroup = { label: string; items: NavItem[] };

function NavLink({ item, active, onNavigate }: { item: NavItem; active: boolean; onNavigate: () => void }) {
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      className={`flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium transition ${
        active ? "bg-brand/10 text-brand" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
      }`}
    >
      <Icon className={active ? "text-brand" : "text-slate-400"} />
      {item.label}
    </Link>
  );
}

function NavGroupBlock({ group, isActive, onNavigate }: { group: NavGroup; isActive: (href: string) => boolean; onNavigate: () => void }) {
  const visibleItems = group.items.filter((i) => i.show);
  if (visibleItems.length === 0) return null;
  return (
    <div>
      <p className="mb-1 px-2.5 text-xs font-semibold uppercase tracking-wide text-slate-400">{group.label}</p>
      <ul className="space-y-0.5">
        {visibleItems.map((item) => (
          <li key={item.href}>
            <NavLink item={item} active={isActive(item.href)} onNavigate={onNavigate} />
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Sidebar({
  role, showSupport, showOrders, mobileOpen, onClose,
}: {
  role: string; showSupport: boolean; showOrders: boolean; mobileOpen: boolean; onClose: () => void;
}) {
  const pathname = usePathname();

  const groups: NavGroup[] = [
    {
      label: "Operations",
      items: [
        { href: "/staff/dashboard", label: "Dashboard", icon: DashboardIcon, show: true },
        { href: "/staff/stays", label: "Stays", icon: BedIcon, show: canViewStays(role) },
        { href: "/staff/tasks", label: "My tasks", icon: CheckSquareIcon, show: canViewRequests(role) || canViewFeedback(role) },
        { href: "/staff/checkin", label: "Check-in", icon: BedIcon, show: canCheckIn(role) },
      ],
    },
    {
      label: "Guest Experience",
      items: [
        { href: "/staff/requests", label: "Requests", icon: InboxIcon, show: canViewRequests(role) },
        { href: "/staff/feedback", label: "Feedback", icon: StarIcon, show: canViewFeedback(role) },
        { href: "/staff/guide", label: "Guide", icon: BookIcon, show: canViewContent(role) },
      ],
    },
    {
      label: "Content",
      items: [
        { href: "/staff/content", label: "Branding", icon: ImageIcon, show: canViewContent(role) },
        { href: "/staff/menu", label: "Menu", icon: UtensilsIcon, show: canViewContent(role) },
      ],
    },
    {
      label: "Commerce",
      items: [
        { href: "/staff/orders", label: "Orders", icon: ShoppingBagIcon, show: showOrders && canViewOrders(role) },
      ],
    },
    {
      label: "Support",
      items: [
        { href: "/staff/support", label: "Support", icon: LifeBuoyIcon, show: showSupport },
      ],
    },
  ];

  const platformGroup: NavGroup = {
    label: "Platform Admin",
    items: [{ href: "/staff/platform", label: "Platform", icon: BuildingIcon, show: canAccessPlatform(role) }],
  };

  function isActive(href: string) {
    return pathname === href || (pathname?.startsWith(href + "/") ?? false);
  }

  const onNavigate = onClose;

  const content = (
    <nav className="flex h-full flex-col gap-6 overflow-y-auto px-3 py-4">
      {groups.map((group) => (
        <NavGroupBlock key={group.label} group={group} isActive={isActive} onNavigate={onNavigate} />
      ))}
      {canAccessPlatform(role) ? (
        <div className="mt-auto border-t border-slate-200 pt-4">
          <NavGroupBlock group={platformGroup} isActive={isActive} onNavigate={onNavigate} />
        </div>
      ) : null}
    </nav>
  );

  return (
    <>
      <aside className="hidden w-60 shrink-0 border-r border-slate-200 bg-white lg:block">{content}</aside>

      {mobileOpen ? (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-slate-900/30" onClick={onClose} />
          <aside className="absolute inset-y-0 left-0 w-64 bg-white shadow-xl">{content}</aside>
        </div>
      ) : null}
    </>
  );
}
