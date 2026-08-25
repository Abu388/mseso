"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateTrip } from "@/services/trip-management/trips";
import type { TripUpdateInput } from "@/types/trip";

export function useUpdateTrip() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: TripUpdateInput }) => updateTrip(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["trips"] });
      queryClient.invalidateQueries({ queryKey: ["tripsList"] });
    },
  });
}