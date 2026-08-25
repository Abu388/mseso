"use client";

import { useQuery } from "@tanstack/react-query";
import { searchPlace } from "@/services/map/geocode";

// Only fires once the user has typed something meaningful
export function useGeocode(query: string) {
  return useQuery({
    queryKey: ["geocode", query],
    queryFn: () => searchPlace(query),
    enabled: query.trim().length > 1,
    staleTime: 60_000,
  });
}