"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchSafeRoutes } from "@/services/trip-management/safeRoutes";

export function useSafeRoutes() {
  return useQuery({
    queryKey: ["safe-routes"],
    queryFn: fetchSafeRoutes,
    // Not consumed by the trip-creation wizard (it tracks only routes saved
    // during the current session) — available for admin-facing views that
    // list all active routes.
    refetchInterval: 15_000,
  });
}
