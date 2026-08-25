import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { createTrip, fetchTrips } from '@/services/trip-management/trips';
import { Trip, TripCreateInput } from '@/types/trip'; // Use the types we created earlier!

export const useTripsData = () => {
  return useQuery<Trip[], Error>({
    queryKey: ['tripsList'],
    queryFn: fetchTrips // Real Axios fetch
  });
};

export const useCreateTrip = (onSuccessCallback?: () => void) => {
  const queryClient = useQueryClient();

  return useMutation({
    // Expect the specifically mapped TripCreateInput that FastAPI wants
    mutationFn: async (newTrip: TripCreateInput) => {
      return await createTrip(newTrip); 
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tripsList'] });
      if (onSuccessCallback) onSuccessCallback();
    }
  });
};