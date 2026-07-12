"use client";

import type { ComponentType, SVGProps } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  canViewStays, canViewRequests, canViewFeedback, canViewOrders, canViewContent, canCheckIn,
} from "@/lib/permissions";
import { ROLE_LABEL } from "@/lib/roles";
import {
  DashboardIcon, BedIcon, CheckSquareIcon, InboxIcon, StarIcon, BookIcon, ImageIcon, UtensilsIcon,
  ShoppingBagIcon, LifeBuoyIcon, XIcon,
} from "@/components/ui/Icon";

type NavItem = { href: string; label: string; icon: ComponentType<SVGProps<SVGSVGElement>>; show: boolean };
type NavGroup = { label: string; items: NavItem[] };

function initials(text: string): string {
  return text
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");
}

function NavLink({ item, active, onNavigate }: { item: NavItem; active: boolean; onNavigate: () => void }) {
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      className={`flex min-h-[40px] items-center gap-2.5 rounded-[10px] px-2.5 py-2 text-sm font-medium transition ${
        active ? "bg-forest text-white shadow-card" : "text-sky-100/80 hover:bg-white/10 hover:text-white"
      }`}
    >
      <Icon className={active ? "text-mint" : "text-sky-100/60"} />
      {item.label}
    </Link>
  );
}

function NavGroupBlock({ group, isActive, onNavigate }: { group: NavGroup; isActive: (href: string) => boolean; onNavigate: () => void }) {
  const visibleItems = group.items.filter((i) => i.show);
  if (visibleItems.length === 0) return null;
  return (
    <div>
      <p className="mb-1 px-2.5 text-[10px] font-bold uppercase tracking-[0.14em] text-sky-100/50">{group.label}</p>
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
  role, name, hotelName, showSupport, showOrders, mobileOpen, onClose,
}: {
  role: string; name: string; hotelName: string; showSupport: boolean; showOrders: boolean;
  mobileOpen: boolean; onClose: () => void;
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
      label: "Guest experience",
      items: [
        { href: "/staff/requests", label: "Requests", icon: InboxIcon, show: canViewRequests(role) },
        { href: "/staff/feedback", label: "Feedback", icon: StarIcon, show: canViewFeedback(role) },
        { href: "/staff/guide", label: "Guide", icon: BookIcon, show: canViewContent(role) },
      ],
    },
    {
      label: "Branding & menu",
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

  function isActive(href: string) {
    return pathname === href || (pathname?.startsWith(href + "/") ?? false);
  }

  const onNavigate = onClose;

  const content = (
    <div className="flex h-full flex-col bg-navy text-white">
      {/* Property identity */}
      <div className="px-3 pt-4">
        <div className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-white/5 px-3 py-2.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-mint text-xs font-bold text-forest">
            {initials(hotelName) || "H"}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-white">{hotelName}</p>
            <p className="text-[11px] text-sky-100/60">Hotel workspace</p>
          </div>
        </div>
      </div>

      <nav aria-label="Staff navigation" className="flex flex-1 flex-col gap-5 overflow-y-auto px-3 py-4">
        {groups.map((group) => (
          <NavGroupBlock key={group.label} group={group} isActive={isActive} onNavigate={onNavigate} />
        ))}
      </nav>

      {/* Signed-in staff identity */}
      <div className="border-t border-white/10 px-3 py-3">
        <div className="flex items-center gap-2.5 px-1.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/10 text-xs font-bold text-mint">
            {initials(name) || "S"}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-white">{name}</p>
            <p className="text-[11px] text-sky-100/60">{ROLE_LABEL[role] || role}</p>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden w-60 shrink-0 lg:block">{content}</aside>

      {mobileOpen ? (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-ink/40" onClick={onClose} />
          <aside className="absolute inset-y-0 left-0 w-64 shadow-lift">
            <button
              type="button"
              onClick={onClose}
              aria-label="Close menu"
              className="absolute right-3 top-3 z-10 rounded-lg p-1.5 text-sky-100/70 hover:bg-white/10 hover:text-white"
            >
              <XIcon />
            </button>
            {content}
          </aside>
        </div>
      ) : null}
    </>
  );
}
