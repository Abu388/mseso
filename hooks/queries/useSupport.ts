import { useQuery } from '@tanstack/react-query';
import { fetchSupportDataApi } from '@/services/api/support';

export const useSupportData = () => {
  return useQuery({
    queryKey: ['supportModuleData'],
    queryFn: fetchSupportDataApi,
  });
};
