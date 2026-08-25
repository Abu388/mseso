import { useQuery } from '@tanstack/react-query';
import { fetchBroadcastHistory } from '@/services/api/communication';
import type { BroadcastRecord } from '@/types/communication';

export function useBroadcastHistory() {
  return useQuery<BroadcastRecord[]>({
    queryKey: ['broadcast-history'],
    queryFn: fetchBroadcastHistory,
  });
}
