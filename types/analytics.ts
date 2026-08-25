export type AlertPriorityCategory = 'Critical' | 'Major' | 'Minor' | 'Average';

export interface AlertPriorityMetric {
  category: AlertPriorityCategory;
  count: number;
  color: string;
}
