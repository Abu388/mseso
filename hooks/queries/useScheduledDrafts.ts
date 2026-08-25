import { useQuery } from '@tanstack/react-query';
import { fetchScheduledDrafts } from '@/services/api/communication';
import type { ScheduledDraftRecord } from '@/types/communication';

export function useScheduledDrafts() {
  return useQuery<ScheduledDraftRecord[]>({
    queryKey: ['scheduled-drafts'],
    queryFn: fetchScheduledDrafts,
  });
}
