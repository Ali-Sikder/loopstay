"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { HomeIcon, MessageIcon, UtensilsIcon, BookIcon, StarIcon } from "@/components/ui/Icon";

export default function GuestBottomNav({
  hotelSlug, showRequests, showGuide, showOrders, showFeedback,
}: {
  hotelSlug: string; showRequests: boolean; showGuide: boolean; showOrders: boolean; showFeedback: boolean;
}) {
  const pathname = usePathname();
  const base = `/g/${hotelSlug}`;

  const items = [
    { href: `${base}/portal`, label: "Home", icon: HomeIcon, show: true },
    { href: `${base}/requests`, label: "Requests", icon: MessageIcon, show: showRequests },
    { href: `${base}/orders`, label: "Order", icon: UtensilsIcon, show: showOrders },
    { href: `${base}/guide`, label: "Guide", icon: BookIcon, show: showGuide },
    { href: `${base}/feedback`, label: "Feedback", icon: StarIcon, show: showFeedback },
  ].filter((i) => i.show);

  if (items.length < 2) return null;

  return (
    <nav
      aria-label="Guest portal"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-mist bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur"
    >
      <div className="mx-auto flex max-w-md items-stretch justify-around">
        {items.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname?.startsWith(href + "/");
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`flex min-h-[52px] min-w-[44px] flex-1 flex-col items-center justify-center gap-0.5 px-1 py-1.5 text-[11px] font-semibold transition ${
                active ? "text-brand" : "text-slate-500 hover:text-ink"
              }`}
            >
              <span
                className={`flex h-6 w-11 items-center justify-center rounded-full transition ${
                  active ? "bg-mint text-forest" : ""
                }`}
              >
                <Icon width={17} height={17} />
              </span>
              {label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
