import type { AlertPriorityMetric } from '@/types/analytics';

export const mockPriorityMetrics: AlertPriorityMetric[] = [
  { category: 'Critical', count: 0, color: '#EF4444' },
  { category: 'Major', count: 18, color: '#F87171' },
  { category: 'Minor', count: 16, color: '#10B981' },
  { category: 'Average', count: 7, color: '#0EA5E9' },
];

export const fetchPriorityMetrics = async (): Promise<AlertPriorityMetric[]> => {
  return new Promise((resolve) => {
    setTimeout(() => resolve(mockPriorityMetrics), 300);
  });
};
