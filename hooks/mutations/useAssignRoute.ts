"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { assignRoute } from "@/services/trip-management/safeRoutes";

export function useAssignRoute() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: assignRoute,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["safe-routes"] });
    },
  });
}
