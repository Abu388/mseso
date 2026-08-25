"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateRoute } from "@/services/trip-management/safeRoutes";
import type { UpdateRouteInput } from "@/components/features/trip-management/safe-route/types";

export function useUpdateRoute() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateRouteInput }) => updateRoute(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["safe-routes"] });
    },
  });
}
