"use client";

import { useQuery } from "@tanstack/react-query";
import { getRoute } from "@/services/map/route";
import type { LatLng } from "@/types/map";

export function useRoute(from: LatLng | null, to: LatLng | null) {
  return useQuery({
    queryKey: ["route", from, to],
    queryFn: () => getRoute(from as LatLng, to as LatLng),
    enabled: !!from && !!to,
  });
}