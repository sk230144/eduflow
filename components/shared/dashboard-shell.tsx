"use client";

import { useState } from "react";
import Sidebar from "@/components/shared/sidebar";
import Topbar from "@/components/shared/topbar";

export default function DashboardShell({ role, children }: { role: string; children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);



  
  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <Sidebar role={role} open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        <Topbar onMenuClick={() => setSidebarOpen(true)} />
        <main className="flex-1 overflow-y-auto p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}
