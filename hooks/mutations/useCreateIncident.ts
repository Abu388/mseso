import { useMutation, useQueryClient } from '@tanstack/react-query';
import { z } from 'zod';
import { createIncidentApi } from '@/services/api/incidents';

export const createIncidentSchema = z.object({
  date: z.string().min(1, 'Date is required'),
  time: z.string().min(1, 'Time is required'),
  location: z.string().min(3, 'Location must be at least 3 characters'),
  severity: z.enum(['Critical', 'Major', 'Minor', 'Low']),
  type: z.enum(['Technical', 'Environmental', 'Security', 'Safety', 'Other']),
  description: z.string().min(5, 'Description must be at least 5 characters'),
  attachments: z.custom<FileList | null>().optional()
});

export type CreateIncidentFormValues = z.infer<typeof createIncidentSchema>;

export const useCreateIncident = (onSuccessCallback?: () => void) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (values: CreateIncidentFormValues) =>
      createIncidentApi(values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['incidentsList'] });
      if (onSuccessCallback) onSuccessCallback();
    }
  });
};

