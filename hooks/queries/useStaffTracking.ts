import { useQuery } from '@tanstack/react-query';
import { fetchLiveStaffTracking } from '@/services/mock/staff-tracking.mock';
import { fetchLiveStaffTrackingFromApi } from '@/services/api/staff-tracking';
import type { StaffTrackingData } from '@/types/staff-tracking';

const useMock = process.env.NEXT_PUBLIC_USE_MOCK === 'true';

const fetchStaffTracking = useMock ? fetchLiveStaffTracking : fetchLiveStaffTrackingFromApi;

export const useStaffTracking = () => {
  return useQuery<StaffTrackingData, Error>({
    queryKey: ['liveStaffTracking'],
    queryFn: fetchStaffTracking,
    refetchInterval: 5000,
    staleTime: 3000,
    retry: 2,
    refetchOnWindowFocus: true,
  });
};
