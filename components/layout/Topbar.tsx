"use client";

import Link from "next/link";
import Image from "next/image";
import { Search, Bell, Menu } from "lucide-react";
import { useAuthUser, roleBadge } from "@/hooks/useAuthUser";
import type { BreadcrumbItem } from "@/constants/navigation";

interface TopbarProps {
  title: string;
  breadcrumbs?: BreadcrumbItem[];
  onMenuToggle: () => void;
}

export default function Topbar({ title, breadcrumbs, onMenuToggle }: TopbarProps) {
  const user = useAuthUser();
  const badge = roleBadge(user.role);
  return (
    <header className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-slate-200/60 bg-white/80 px-4 sm:px-6 topbar-glass">
      {/* Left: Hamburger + Page Title */}
      <div className="flex items-center gap-3">
        {/* Mobile hamburger */}
        <button
          onClick={onMenuToggle}
          className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-500 transition-all duration-200 hover:bg-slate-100 hover:text-slate-700 lg:hidden"
          aria-label="Toggle menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div>
          <h1 className="text-base sm:text-lg font-bold tracking-tight text-slate-900">
            {title}
          </h1>
          <div className="hidden sm:flex items-center gap-1.5 text-[11px] text-slate-400">
            <Link href="/" className="hover:text-slate-700 transition-colors font-medium">Home</Link>
            <span className="text-slate-300">/</span>
            <span className="font-medium text-slate-500">{title}</span>
          </div>
        </div>
      </div>

      {/* Right: Search + Utilities + User */}
      <div className="flex items-center gap-1.5 sm:gap-2">
        {/* Search Input */}
        <div className="relative hidden md:flex items-center">
          <Search className="absolute left-3 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search anything..."
            className="h-9 w-56 rounded-xl border border-slate-200/80 bg-slate-50/50 pl-9 pr-4 text-[13px] text-slate-700 placeholder-slate-400 outline-none transition-all duration-200 focus:border-indigo-300 focus:bg-white focus:ring-2 focus:ring-indigo-500/10"
          />
          <kbd className="pointer-events-none absolute right-2.5 rounded-md border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-medium text-slate-400 shadow-sm">
            ⌘K
          </kbd>
        </div>

        {/* Search button (mobile) */}
        <button className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 transition-all duration-200 hover:bg-slate-100 hover:text-slate-600 md:hidden">
          <Search className="h-4.5 w-4.5" />
        </button>

        {/* Divider */}
        <div className="mx-0.5 hidden h-6 w-px bg-slate-200/80 sm:block" />

        {/* Notifications */}
        <button className="relative flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 transition-all duration-200 hover:bg-slate-100 hover:text-slate-600">
          <Bell className="h-4.5 w-4.5" />
          <span className="absolute right-1.5 top-1.5 flex h-2 w-2 items-center justify-center">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-red-500 shadow-sm shadow-red-500/50" />
          </span>
        </button>

        {/* Divider */}
        <div className="mx-0.5 hidden h-6 w-px bg-slate-200/80 sm:block" />

        {/* User Profile */}
        <button className="flex items-center gap-2 sm:gap-3 rounded-xl py-1.5 pl-1.5 pr-2 sm:pr-3 transition-all duration-200 hover:bg-slate-50">
          {/* Avatar */}
          <div className="relative">
            {user.avatarUrl ? (
              <div className="relative h-9 w-9 overflow-hidden rounded-full shadow-md shadow-indigo-500/20">
                <Image
                  src={user.avatarUrl}
                  alt={user.name}
                  fill
                  sizes="36px"
                  className="object-cover"
                />
              </div>
            ) : (
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-linear-to-br from-indigo-500 to-purple-600 text-xs font-bold text-white shadow-md shadow-indigo-500/20">
                {user.initials}
              </div>
            )}
            <div className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-white bg-emerald-400" />
          </div>

          {/* Name & Role */}
          <div className="hidden flex-col items-start sm:flex">
            <span className="text-[13px] font-semibold leading-tight text-slate-800">
              {user.name}
            </span>
            <span className="text-[11px] leading-tight text-slate-400">
              {user.role || user.email}
            </span>
          </div>

          {/* Role Badge */}
          {badge && (
            <span className="rounded-lg bg-linear-to-r from-indigo-500 to-purple-600 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white shadow-sm shadow-indigo-500/25">
              {badge}
            </span>
          )}
        </button>
      </div>
    </header>
  );
}
