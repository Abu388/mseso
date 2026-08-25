"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteHazardZone } from "@/services/map/hazardZones";

export function useDeleteHazardZone() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => deleteHazardZone(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["hazard-zones"] });
    },
  });
}