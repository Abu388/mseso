import { useMutation, useQueryClient } from '@tanstack/react-query';
import { deleteIncidentApi } from '@/services/api/incidents';

export const useDeleteIncident = (onSuccessCallback?: () => void) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteIncidentApi(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['incidentsList'] });
      if (onSuccessCallback) onSuccessCallback();
    }
  });
};

