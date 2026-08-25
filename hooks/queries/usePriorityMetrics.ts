import { useQuery } from '@tanstack/react-query';
import { fetchPriorityMetrics } from '@/services/mock/analytics.mock';
import type { AlertPriorityMetric } from '@/types/analytics';

export const usePriorityMetrics = () => {
  return useQuery<AlertPriorityMetric[], Error>({
    queryKey: ['activeAlertsByPriority'],
    queryFn: fetchPriorityMetrics,
  });
};
