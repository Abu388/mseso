import { useMutation, useQueryClient } from '@tanstack/react-query';
import { dispatchPolice as dispatchPoliceApi, dispatchMedical as dispatchMedicalApi } from '@/services/api/sos';

export const useDispatchPolice = (onSuccessCallback?: () => void) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => dispatchPoliceApi(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['activeSosAlerts'] });
      if (onSuccessCallback) onSuccessCallback();
    },
  });
};

export const useDispatchMedical = (onSuccessCallback?: () => void) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => dispatchMedicalApi(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['activeSosAlerts'] });
      if (onSuccessCallback) onSuccessCallback();
    },
  });
};
