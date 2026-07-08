"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const ITEMS = [
  { href: "/platform", label: "Dashboard" },
  { href: "/platform/hotels", label: "Hotels" },
  { href: "/platform/tickets", label: "Tickets" },
  { href: "/platform/billing", label: "Billing" },
  { href: "/platform/invoices", label: "Invoices" },
  { href: "/platform/billing-queries", label: "Billing queries" },
];

export default function PlatformNav() {
  const pathname = usePathname();
  function isActive(href: string) {
    if (href === "/platform") return pathname === "/platform";
    return pathname === href || (pathname?.startsWith(href + "/") ?? false);
  }
  return (
    <nav className="flex flex-wrap items-center gap-1 text-sm">
      {ITEMS.map((item) => (
        <Link key={item.href} href={item.href}
          className={`rounded-md px-2.5 py-1.5 font-medium transition ${
            isActive(item.href) ? "bg-white/15 text-white" : "text-slate-300 hover:bg-white/10 hover:text-white"
          }`}>
          {item.label}
        </Link>
      ))}
    </nav>
  );
}
