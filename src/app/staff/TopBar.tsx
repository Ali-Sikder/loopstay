import Link from "next/link";
import { MenuIcon } from "@/components/ui/Icon";
import StaffLogout from "./StaffLogout";

export default function TopBar({
  hotelName, onMenuClick,
}: {
  hotelName: string; onMenuClick: () => void;
}) {
  return (
    <header className="flex h-14 shrink-0 items-center justify-between border-b border-mist bg-white px-4 lg:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button" onClick={onMenuClick}
          className="rounded-lg p-2 text-slate-500 hover:bg-cream lg:hidden"
          aria-label="Open menu"
        >
          <MenuIcon />
        </button>
        <Link href="/staff/dashboard" className="flex items-center gap-2 text-base font-bold tracking-tight text-ink">
          <span className="flex h-7 w-7 items-center justify-center rounded-[8px_8px_8px_3px] bg-forest text-sm text-white" aria-hidden>
            <span className="font-serif">L</span>
          </span>
          Loomstay
        </Link>
        <span className="hidden text-sm text-slate-400 sm:inline" aria-hidden>·</span>
        <span className="hidden text-sm text-slate-500 sm:inline">{hotelName}</span>
      </div>
      <StaffLogout />
    </header>
  );
}
