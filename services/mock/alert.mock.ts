import { CreateAlertFormValues, CreateAlertResponse } from '@/types/alert';

export const submitCreateAlert = async (_payload: CreateAlertFormValues): Promise<CreateAlertResponse> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        success: true,
        alertId: `ALT-${Math.floor(100000 + Math.random() * 900000)}`,
        timestamp: new Date().toISOString()
      });
    }, 600);
  });
};
