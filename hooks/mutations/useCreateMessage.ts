import { useMutation } from '@tanstack/react-query';
import { z } from 'zod';
import { sendMessage as sendMessageApi } from '@/services/api/communication';
import type { CreateMessageFormValues } from '@/types/communication';

const recipientSchema = z.object({
  id: z.string(),
  name: z.string(),
  initials: z.string().optional(),
  type: z.enum(['team', 'individual']),
});

export const createMessageSchema = z.object({
  messageType: z.enum(['Mass Message', 'Targeted Message']),
  location: z.string().optional(),
  department: z.string().optional(),
  title: z.string().min(3, 'Message title is required'),
  priority: z.enum(['Normal', 'High', 'Critical']),
  content: z.string().min(5, 'Message content is required'),
  deliveryChannels: z
    .array(z.enum(['SMS', 'Email', 'Push', 'Voice']))
    .min(1, 'Select at least one delivery channel'),
  recipients: z.array(recipientSchema).min(1, 'Select at least one recipient'),
});

export type CreateMessageSchemaType = z.infer<typeof createMessageSchema>;

export const useCreateMessage = () => {
  return useMutation({
    mutationFn: (data: CreateMessageFormValues) => sendMessageApi(data),
  });
};

