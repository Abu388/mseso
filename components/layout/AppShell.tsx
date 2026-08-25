"use client";

import { useState, useCallback, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";
import { NAV_ITEMS, ROUTE_METADATA } from "@/constants/navigation";

interface AppShellProps {
  children: React.ReactNode;
}

export default function AppShell({ children }: AppShellProps) {
  const [isCollapsed, setIsCollapsed] = useState(true);
  const [isHovered, setIsHovered] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const pathname = usePathname();
  const router = useRouter();

  const effectiveCollapsed = isCollapsed && !isHovered;

  const routeMeta = ROUTE_METADATA[pathname];
  const currentPage = NAV_ITEMS.find((item) => item.href === pathname);
  const title = routeMeta?.title ?? currentPage?.label ?? "Dashboard Overview";
  const breadcrumbs = routeMeta?.breadcrumbs;

  const handleMobileClose = useCallback(() => setMobileOpen(false), []);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("token");
      const user = localStorage.getItem("user");
      if (!token || !user) {
        setIsAuthenticated(false);
        router.replace(`/login?redirect=${encodeURIComponent(pathname)}`);
      } else {
        setIsAuthenticated(true);
      }
    }
  }, [pathname, router]);

  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  // Render loading guard state while verifying authentication
  if (isAuthenticated === null || isAuthenticated === false) {
    return (
      <div className="min-h-screen bg-[#f1f5f9] flex flex-col items-center justify-center space-y-3">
        <div className="size-10 rounded-full border-3 border-[#0C1C45] border-t-[#00E5D9] animate-spin" />
        <p className="text-xs text-slate-500 font-medium">Verifying access authorization...</p>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen bg-[#f1f5f9]">
      {/* Mobile Backdrop */}
      <div
        className={`fixed inset-0 z-40 bg-black/50 backdrop-blur-sm transition-opacity duration-300 lg:hidden ${
          mobileOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        onClick={handleMobileClose}
        aria-hidden="true"
      />

      {/* Sidebar */}
      <Sidebar
        isCollapsed={isCollapsed}
        onToggle={() => setIsCollapsed((prev) => !prev)}
        mobileOpen={mobileOpen}
        onMobileClose={handleMobileClose}
        onHoverChange={setIsHovered}
      />

      {/* Main Content Area */}
      <div
        className={`flex min-h-screen flex-col transition-all duration-300 ease-[cubic-bezier(0.4,0,0.2,1)] ${
          effectiveCollapsed ? "lg:ml-[72px]" : "lg:ml-[260px]"
        }`}
      >
        {/* Topbar */}
        <Topbar
          title={title}
          breadcrumbs={breadcrumbs}
          onMenuToggle={() => setMobileOpen((prev) => !prev)}
        />

        {/* Page Content */}
        <main className="flex-1 p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}
