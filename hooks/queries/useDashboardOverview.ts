import { useQuery } from '@tanstack/react-query';
import { fetchMockDashboardData } from '@/services/mock/dashboard.mock';
import { DashboardPageData } from '@/types/dashboard';

export const useDashboardOverviewData = () => {
  return useQuery<DashboardPageData, Error>({
    queryKey: ['dashboardOverview'],
    queryFn: fetchMockDashboardData
  });
};
