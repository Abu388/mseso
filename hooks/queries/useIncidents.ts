import { useQuery } from '@tanstack/react-query';
import { fetchIncidentsApi, FetchIncidentsParams } from '@/services/api/incidents';
import { Incident } from '@/types/incident';

export const useIncidentsData = (params?: FetchIncidentsParams) => {
  return useQuery<Incident[], Error>({
    queryKey: ['incidentsList', params],
    queryFn: () => fetchIncidentsApi(params)
  });
};

