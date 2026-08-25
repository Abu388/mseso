import { useMutation, useQueryClient } from '@tanstack/react-query';
import { deleteAlertRequest } from '@/services/mock/alerts-log.mock';
import { deleteAlert as deleteAlertApi } from '@/services/api/alerts';

const useMock = process.env.NEXT_PUBLIC_USE_MOCK === 'true';

export const useDeleteAlert = (onSuccessCallback?: () => void) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => (useMock ? deleteAlertRequest(id) : deleteAlertApi(id)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['alertsLogList'] });
      if (onSuccessCallback) onSuccessCallback();
    }
  });
};
