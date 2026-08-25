"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteTrip } from "@/services/trip-management/trips";

export function useDeleteTrip() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (id: number) => deleteTrip(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["trips"] });
      queryClient.invalidateQueries({ queryKey: ["tripsList"] });
    },
  });
}