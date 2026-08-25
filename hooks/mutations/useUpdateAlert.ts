import { useMutation, useQueryClient } from '@tanstack/react-query';
import { updateAlertRequest } from '@/services/mock/alerts-log.mock';
import { updateAlert as updateAlertApi } from '@/services/api/alerts';
import type { AlertLogItem } from '@/types/alerts-log';

const useMock = process.env.NEXT_PUBLIC_USE_MOCK === 'true';

export const useUpdateAlert = (onSuccessCallback?: () => void) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (alert: AlertLogItem) => (useMock ? updateAlertRequest(alert) : updateAlertApi(alert)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['alertsLogList'] });
      if (onSuccessCallback) onSuccessCallback();
    }
  });
};
