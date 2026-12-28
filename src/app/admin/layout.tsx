"use client";

import { useCallback, useState, type ReactNode } from "react";
import AdminSidebar from "@/components/admin/layout/AdminSidebar";
import AdminHeader from "@/components/admin/layout/AdminHeader";

export default function AdminShell({ children }: { children: ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleClose = useCallback(() => {
    setSidebarOpen(false);
  }, []);

  const handleOpen = useCallback(() => {
    setSidebarOpen(true);
  }, []);

  return (
    <div className="min-h-screen bg-[#F7F5EF] dark:bg-[#111A15]">
      {/* Sidebar */}
      <AdminSidebar isOpen={sidebarOpen} onClose={handleClose} />

      {/* Main Content */}
      <div className="min-h-screen lg:ml-[256px]">
        {/* Header */}
        <AdminHeader onOpenSidebar={handleOpen} />

        {/* Page Content (Compact top padding) */}
        <main className="px-4 pb-6 pt-3 sm:px-6 sm:pt-4 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
