"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateHazardZone } from "@/services/map/hazardZones";
import type { UpdateHazardZoneInput } from "@/types/hazardZone";

export function useUpdateHazardZone() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateHazardZoneInput }) => updateHazardZone(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["hazard-zones"] });
    },
  });
}