"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchWorkerLocations } from "@/services/map/workerLocations";

export function useWorkerLocations() {
  return useQuery({
    queryKey: ["worker-locations"],
    queryFn: fetchWorkerLocations,
  });
}
