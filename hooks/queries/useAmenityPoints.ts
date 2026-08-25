import { useQuery } from '@tanstack/react-query';
import { fetchAllAmenities, AmenityItem } from '@/services/map/overpass';

export function useAmenities(enabled: boolean) {
  return useQuery<AmenityItem[], Error>({
    queryKey: ['amenity-points', 'all'],
    queryFn: fetchAllAmenities,
    enabled,
    staleTime: 1000 * 60 * 60,
    retry: 5,
  });
}
