import { useQuery } from '@tanstack/react-query';
import {
  fetchSosAlerts as fetchSosAlertsApi,
  fetchFacilities as fetchFacilitiesApi,
  fetchSosStats as fetchSosStatsApi,
} from '@/services/api/sos';
import type { SosAlertItem, EmergencyFacility, SosStats } from '@/types/sos-alert';

export const useSosAlerts = () => {
  return useQuery<SosAlertItem[], Error>({
    queryKey: ['activeSosAlerts'],
    queryFn: fetchSosAlertsApi,
  });
};

export const useEmergencyFacilities = () => {
  return useQuery<EmergencyFacility[], Error>({
    queryKey: ['emergencyFacilities'],
    queryFn: fetchFacilitiesApi,
  });
};

export const useSosStats = () => {
  return useQuery<SosStats, Error>({
    queryKey: ['sosStats'],
    queryFn: fetchSosStatsApi,
  });
};
