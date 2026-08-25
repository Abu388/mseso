"use client";

import Image from "next/image";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { usePathname } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import {
  ChevronLeft,
  ChevronRight,
  LogOut,
  Loader2,
} from "lucide-react";
import { NAV_ITEMS } from "@/constants/navigation";
import { logoutApi } from "@/services/api/auth";

interface SidebarProps {
  isCollapsed: boolean;
  onToggle: () => void;
  mobileOpen: boolean;
  onMobileClose: () => void;
  onHoverChange?: (isHovered: boolean) => void;
}

export default function Sidebar({ isCollapsed, onToggle, mobileOpen, onMobileClose, onHoverChange }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const effectiveCollapsed = isCollapsed && !isHovered;

  const handleMouseEnter = () => {
    if (typeof window !== "undefined" && window.innerWidth >= 1024) {
      setIsHovered(true);
      onHoverChange?.(true);
    }
  };

  const handleMouseLeave = () => {
    if (typeof window !== "undefined" && window.innerWidth >= 1024) {
      setIsHovered(false);
      onHoverChange?.(false);
    }
  };

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await logoutApi();
      queryClient.clear();
      router.push("/login");
    } finally {
      setIsLoggingOut(false);
      setLogoutConfirmOpen(false);
    }
  };

  return (
    <aside
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className={`group fixed inset-y-0 left-0 z-50 flex flex-col transition-all duration-300 ease-[cubic-bezier(0.4,0,0.2,1)] ${
        effectiveCollapsed ? "w-[72px]" : "w-[280px] max-w-[85vw] lg:w-[260px] shadow-2xl"
      } max-lg:shadow-2xl ${
        mobileOpen ? "translate-x-0" : "max-lg:-translate-x-full"
      }`}
      style={{
        background:
          "linear-gradient(180deg, #0c1222 0%, #0f1a2e 40%, #111d35 100%)",
      }}
    >
      {/* Subtle top accent line */}
      <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-indigo-500 via-purple-500 to-sky-500" />

      {/* Brand Header */}
      <Link
        href="/"
        title="Return to Mseso Homepage"
        className="flex h-16 items-center border-b border-white/[0.06] px-4 group/brand hover:bg-white/[0.04] transition-colors cursor-pointer"
      >
        <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 border border-white/20 p-1.5 overflow-hidden shadow-inner group-hover/brand:scale-105 transition-transform">
          <Image
            src="/images/home/logo.png"
            alt="Mseso Logo"
            width={32}
            height={32}
            className="size-full object-contain"
          />
        </div>
        {!effectiveCollapsed && (
          <div className="ml-3 flex flex-col overflow-hidden whitespace-nowrap">
            <span className="text-[14px] font-bold tracking-tight text-white group-hover/brand:text-[#00E5D9] transition-colors">
              Mseso
            </span>
            <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-400">
              Safety Platform
            </span>
          </div>
        )}
      </Link>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 sidebar-scrollbar">
        {/* Section label */}
        {!effectiveCollapsed && (
          <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.15em] text-slate-500">
            Navigation
          </p>
        )}
        <ul className="flex flex-col gap-0.5">
          {NAV_ITEMS.map((item) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;

            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  title={effectiveCollapsed ? item.label : undefined}
                  onClick={onMobileClose}
                  className={`group/item relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium transition-all duration-200 ${
                    effectiveCollapsed ? "justify-center" : ""
                  } ${
                    isActive
                      ? "bg-gradient-to-r from-indigo-500/20 to-purple-500/10 text-white sidebar-active-glow"
                      : "text-slate-400 hover:bg-white/[0.05] hover:text-slate-200"
                  }`}
                >
                  {/* Active indicator bar */}
                  {isActive && (
                    <div className="absolute left-0 top-1/2 -translate-y-1/2 h-6 w-[3px] rounded-full bg-gradient-to-b from-indigo-400 to-purple-500" />
                  )}

                  {/* Hover indicator when not active */}
                  {!isActive && (
                    <div className="absolute left-0 top-1/2 -translate-y-1/2 h-0 w-[3px] rounded-full bg-slate-600 transition-all duration-200 group-hover/item:h-4" />
                  )}

                  <Icon
                    className={`h-[18px] w-[18px] shrink-0 transition-colors duration-200 ${
                      isActive
                        ? "text-indigo-400"
                        : "text-slate-500 group-hover/item:text-slate-300"
                    }`}
                    strokeWidth={isActive ? 2.2 : 1.8}
                  />
                  {!effectiveCollapsed && (
                    <span className="truncate">{item.label}</span>
                  )}

                  {/* Tooltip for collapsed state */}
                  {effectiveCollapsed && (
                    <div className="pointer-events-none absolute left-full ml-3 rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-medium text-white opacity-0 shadow-xl transition-opacity duration-150 group-hover/item:opacity-100">
                      {item.label}
                      <div className="absolute left-0 top-1/2 -translate-x-1 -translate-y-1/2 border-4 border-transparent border-r-slate-800" />
                    </div>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Footer */}
      <div className="mt-auto border-t border-white/[0.06] p-3">
        {/* Collapse toggle */}
        <button
          onClick={onToggle}
          className={`hidden lg:flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium text-slate-400 transition-all duration-200 hover:bg-white/[0.05] hover:text-slate-200 ${
            effectiveCollapsed ? "justify-center" : ""
          }`}
        >
          {effectiveCollapsed ? (
            <ChevronRight className="h-[18px] w-[18px] shrink-0" />
          ) : (
            <>
              <ChevronLeft className="h-[18px] w-[18px] shrink-0" />
              <span>Collapse</span>
            </>
          )}
        </button>

        {/* Logout */}
        <button
          onClick={() => setLogoutConfirmOpen(true)}
          title={effectiveCollapsed ? "Logout" : undefined}
          className={`group/logout relative mt-1 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium text-slate-400 transition-all duration-200 hover:bg-red-500/10 hover:text-red-300 ${
            effectiveCollapsed ? "justify-center" : ""
          }`}
        >
          <LogOut className="h-[18px] w-[18px] shrink-0 transition-colors group-hover/logout:text-red-400" />
          {!effectiveCollapsed && <span>Logout</span>}

          {/* Tooltip for collapsed state */}
          {effectiveCollapsed && (
            <div className="pointer-events-none absolute left-full ml-3 rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-medium text-white opacity-0 shadow-xl transition-opacity duration-150 group-hover/logout:opacity-100">
              Logout
              <div className="absolute left-0 top-1/2 -translate-x-1 -translate-y-1/2 border-4 border-transparent border-r-slate-800" />
            </div>
          )}
        </button>
      </div>

      {/* Logout Confirmation Dialog */}
      {logoutConfirmOpen && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="logout-confirm-title"
          onClick={() => !isLoggingOut && setLogoutConfirmOpen(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl border border-slate-100 animate-in fade-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-red-50">
                <LogOut className="h-5 w-5 text-red-600" />
              </div>
              <div>
                <h3 id="logout-confirm-title" className="text-base font-bold text-slate-900">
                  Log out?
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-500">
                  You will be signed out of the Access &amp; Safety Platform and returned to the sign-in page.
                </p>
              </div>
            </div>

            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={() => setLogoutConfirmOpen(false)}
                disabled={isLoggingOut}
                className="flex-1 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition-all hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleLogout}
                disabled={isLoggingOut}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-red-600/25 transition-all hover:bg-red-700 disabled:opacity-60 cursor-pointer"
              >
                {isLoggingOut && <Loader2 className="size-4 animate-spin" />}
                {isLoggingOut ? "Logging out..." : "Logout"}
              </button>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}
