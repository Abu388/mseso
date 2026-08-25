import { useMutation, useQueryClient } from '@tanstack/react-query';
import { saveDraft } from '@/services/api/communication';
import type { CreateMessageFormValues } from '@/types/communication';

export function useSaveDraft() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (values: CreateMessageFormValues & { isDraft?: boolean; scheduledFor?: string }) =>
      saveDraft(values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['scheduled-drafts'] });
    },
  });
}
