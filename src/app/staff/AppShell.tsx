"use client";

import { useState } from "react";
import Sidebar from "./Sidebar";
import TopBar from "./TopBar";

export default function AppShell({
  name, role, hotelName, showSupport, showOrders, children,
}: {
  name: string; role: string; hotelName: string; showSupport: boolean; showOrders: boolean; children: React.ReactNode;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex h-screen flex-col bg-ivory">
      <TopBar hotelName={hotelName} onMenuClick={() => setMobileOpen(true)} />
      <div className="flex min-h-0 flex-1">
        <Sidebar
          role={role} name={name} hotelName={hotelName}
          showSupport={showSupport} showOrders={showOrders}
          mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)}
        />
        <main className="min-w-0 flex-1 overflow-y-auto">
          <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 lg:px-8">{children}</div>
        </main>
      </div>
    </div>
  );
}
