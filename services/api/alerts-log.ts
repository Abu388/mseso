import { apiClient } from '@/lib/api';
import type { ApiResponse } from '@/types/staff-tracking-api';
import type { AlertLogItem } from '@/types/alerts-log';

export async function fetchAlertsLog(): Promise<AlertLogItem[]> {
  const res = await apiClient<ApiResponse<AlertLogItem[]>>('/alerts');
  return res.data;
}
