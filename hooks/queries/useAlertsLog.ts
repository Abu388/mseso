import { useQuery } from '@tanstack/react-query';
import { fetchAlertsLog as fetchAlertsLogMock } from '@/services/mock/alerts-log.mock';
import { fetchAlertsLog as fetchAlertsLogApi } from '@/services/api/alerts-log';
import type { AlertLogItem } from '@/types/alerts-log';

const useMock = process.env.NEXT_PUBLIC_USE_MOCK === 'true';

export const useAlertsLog = () => {
  return useQuery<AlertLogItem[], Error>({
    queryKey: ['alertsLogList'],
    queryFn: useMock ? fetchAlertsLogMock : fetchAlertsLogApi,
  });
};
