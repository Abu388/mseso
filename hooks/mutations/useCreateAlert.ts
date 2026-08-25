import { useMutation, useQueryClient } from '@tanstack/react-query';
import { z } from 'zod';
import { submitCreateAlert as submitCreateAlertMock } from '@/services/mock/alert.mock';
import { createAlert as createAlertApi } from '@/services/api/alerts';
import type { CreateAlertFormValues } from '@/types/alert';

const useMock = process.env.NEXT_PUBLIC_USE_MOCK === 'true';

const pollingOptionSchema = z.object({
  value: z.string(),
  label: z.string()
});

const pollingQuestionSchema = z.object({
  id: z.string(),
  questionText: z.string().min(1, 'Question text is required'),
  presetTemplate: z.string(),
  options: z.array(z.string()),
  responseOptions: z.array(pollingOptionSchema)
});

export const createAlertSchema = z.object({
  mode: z.enum(['Standard', 'Polling']),
  targetStaffIds: z.array(z.string()).min(1, 'Please select at least one recipient'),
  popupTitle: z.string().min(3, 'Popup title is required'),
  priority: z.enum(['Critical', 'Major', 'Minor', 'Average']),
  popupDescription: z.string().min(5, 'Popup description is required'),
  mobileDisplay: z.object({
    incidentTitle: z.string().min(1, 'Incident title is required'),
    incidentBody: z.string().min(1, 'Incident body is required'),
    timestampMetadata: z.string().min(1, 'Timestamp is required'),
    recommendationTitle: z.string().min(1, 'Recommendation title is required'),
    recommendationBody: z.string().min(1, 'Recommendation body is required'),
    summaryTitle: z.string().min(1, 'Summary title is required'),
    summaryBody: z.string().min(1, 'Summary body is required'),
  }),
  attachmentFile: z.any().optional(),
  deliveryChannels: z.array(z.enum(['SMS', 'Push', 'Email'])).min(1, 'Select at least one delivery channel'),
  pollingQuestions: z.array(pollingQuestionSchema).optional()
});

export type CreateAlertSchemaType = z.infer<typeof createAlertSchema>;

export const useCreateAlert = (onSuccessCallback?: () => void) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateAlertFormValues) =>
      useMock ? submitCreateAlertMock(data) : createAlertApi(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['alertsLogList'] });
      if (onSuccessCallback) onSuccessCallback();
    }
  });
};
