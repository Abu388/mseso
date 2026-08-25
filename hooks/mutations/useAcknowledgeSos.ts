import { useMutation, useQueryClient } from '@tanstack/react-query';
import { acknowledgeSosAlert as acknowledgeSosAlertApi } from '@/services/api/sos';

export const useAcknowledgeSos = (onSuccessCallback?: () => void) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => acknowledgeSosAlertApi(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['activeSosAlerts'] });
      queryClient.invalidateQueries({ queryKey: ['sosStats'] });
      if (onSuccessCallback) onSuccessCallback();
    },
  });
};
