"use client";

import { useEffect, useState } from "react";

export interface AuthUser {
  name: string;
  firstName: string;
  lastName: string;
  role: string;
  email: string;
  initials: string;
  avatarUrl?: string;
}

const FALLBACK: AuthUser = {
  name: "Guest User",
  firstName: "Guest",
  lastName: "User",
  role: "",
  email: "",
  initials: "GU",
};

function deriveInitials(first: string, last: string): string {
  const a = first.trim().charAt(0);
  const b = last.trim().charAt(0);
  return `${a}${b}`.toUpperCase() || "U";
}

/**
 * Reads the authenticated user persisted by signInApi/logoutApi in
 * services/api/auth.ts (localStorage key "user"). Falls back gracefully
 * when no session exists.
 */
export function useAuthUser(): AuthUser {
  const [user, setUser] = useState<AuthUser>(FALLBACK);

  useEffect(() => {
    try {
      const raw = typeof window !== "undefined" ? localStorage.getItem("user") : null;
      if (!raw) return;
      const parsed = JSON.parse(raw);
      const fullName: string = parsed.fullName || parsed.name || "";
      const parts = fullName.trim().split(/\s+/);
      const first = parts[0] || "";
      const last = parts.length > 1 ? parts[parts.length - 1] : "";
      setUser({
        name: fullName || "User",
        firstName: first,
        lastName: last,
        role: parsed.role || "",
        email: parsed.email || "",
        initials: parsed.initials || deriveInitials(first, last),
        avatarUrl: parsed.avatarUrl || undefined,
      });
    } catch {
      // Malformed payload — keep fallback.
    }
  }, []);

  return user;
}

/** Short badge label for the topbar, e.g. "Administrator" -> "Admin". */
export function roleBadge(role: string): string {
  if (!role) return "";
  if (/^admin/i.test(role)) return "Admin";
  return role.split(/\s+/)[0];
}
