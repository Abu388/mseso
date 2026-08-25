import { useMutation, useQueryClient } from '@tanstack/react-query';
import { revokeAlertRequest } from '@/services/mock/alerts-log.mock';
import { revokeAlert as revokeAlertApi } from '@/services/api/alerts';

const useMock = process.env.NEXT_PUBLIC_USE_MOCK === 'true';

export const useRevokeAlert = (onSuccessCallback?: () => void) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => (useMock ? revokeAlertRequest(id) : revokeAlertApi(id)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['alertsLogList'] });
      if (onSuccessCallback) onSuccessCallback();
    }
  });
};
