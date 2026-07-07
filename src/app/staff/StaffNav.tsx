import Link from "next/link";
import { canViewStays, canViewRequests, canCheckIn, canViewContent, canViewFeedback, canViewOrders, canAccessPlatform } from "@/lib/staff-session";
import StaffLogout from "./StaffLogout";

export default function StaffNav({ name, role, showSupport, showOrders }: { name: string; role: string; showSupport: boolean; showOrders: boolean }) {
  const showTasks = canViewRequests(role) || canViewFeedback(role);
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-2xl items-center justify-between px-6 py-4">
        <nav className="flex items-center gap-4 text-sm font-medium text-brand">
          <Link href="/staff/dashboard" className="hover:underline">Dashboard</Link>
          {canViewStays(role) ? <Link href="/staff/stays" className="hover:underline">Stays</Link> : null}
          {canViewRequests(role) ? <Link href="/staff/requests" className="hover:underline">Requests</Link> : null}
          {canViewFeedback(role) ? <Link href="/staff/feedback" className="hover:underline">Feedback</Link> : null}
          {showOrders && canViewOrders(role) ? <Link href="/staff/orders" className="hover:underline">Orders</Link> : null}
          {showTasks ? <Link href="/staff/tasks" className="hover:underline">My tasks</Link> : null}
          {canViewContent(role) ? <Link href="/staff/content" className="hover:underline">Content</Link> : null}
          {canViewContent(role) ? <Link href="/staff/guide" className="hover:underline">Guide</Link> : null}
          {canViewContent(role) ? <Link href="/staff/menu" className="hover:underline">Menu</Link> : null}
          {showSupport ? <Link href="/staff/support" className="hover:underline">Support</Link> : null}
          {canCheckIn(role) ? <Link href="/staff/checkin" className="hover:underline">+ Check-in</Link> : null}
          {canAccessPlatform(role) ? <Link href="/staff/platform" className="hover:underline">Platform</Link> : null}
        </nav>
        <div className="flex items-center gap-3 text-sm text-slate-500">
          <span>{name}</span>
          <StaffLogout />
        </div>
      </div>
    </header>
  );
}
