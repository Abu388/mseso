"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createHazardZone } from "@/services/map/hazardZones";

export function useCreateHazardZone() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createHazardZone,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["hazard-zones"] });
    },
  });
}