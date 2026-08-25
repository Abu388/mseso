"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchHazardZones } from "@/services/map/hazardZones";

export function useHazardZones() {
  return useQuery({
    queryKey: ["hazard-zones"],
    queryFn: fetchHazardZones,
    // Zones don't broadcast over the admin websocket (only worker locations
    // do) — this periodic refetch is what keeps the dashboard reasonably
    // fresh without a manual reload. Adjust or remove if that changes.
    refetchInterval: 15_000,
  });
}