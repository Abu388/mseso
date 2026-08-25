"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteRoute } from "@/services/trip-management/safeRoutes";

export function useDeleteRoute() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteRoute(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["safe-routes"] });
    },
  });
}
