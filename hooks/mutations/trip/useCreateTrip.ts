"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createTrip } from "@/services/trip-management/trips";
import type { TripCreateInput } from "@/types/trip";

export function useCreateTrip() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: TripCreateInput) => createTrip(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["trips"] });
      queryClient.invalidateQueries({ queryKey: ["tripsList"] });
    },
  });
}