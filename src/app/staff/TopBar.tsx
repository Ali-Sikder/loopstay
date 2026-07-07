import Link from "next/link";
import { ROLE_LABEL } from "@/lib/roles";
import Badge from "@/components/ui/Badge";
import { MenuIcon } from "@/components/ui/Icon";
import StaffLogout from "./StaffLogout";

export default function TopBar({
  name, role, hotelName, onMenuClick,
}: {
  name: string; role: string; hotelName: string; onMenuClick: () => void;
}) {
  return (
    <header className="flex h-14 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-4 lg:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button" onClick={onMenuClick}
          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 lg:hidden"
          aria-label="Open menu"
        >
          <MenuIcon />
        </button>
        <Link href="/staff/dashboard" className="text-base font-semibold tracking-tight text-slate-900">
          Loomstay
        </Link>
        <span className="hidden text-sm text-slate-400 sm:inline">·</span>
        <span className="hidden text-sm text-slate-500 sm:inline">{hotelName}</span>
      </div>
      <div className="flex items-center gap-3">
        <div className="hidden items-center gap-2 sm:flex">
          <span className="text-sm font-medium text-slate-700">{name}</span>
          <Badge tone="slate">{ROLE_LABEL[role] || role}</Badge>
        </div>
        <StaffLogout />
      </div>
    </header>
  );
}
