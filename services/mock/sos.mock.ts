import type { SosAlertItem, EmergencyFacility, SosStats } from '@/types/sos-alert';

export const mockSosAlerts: SosAlertItem[] = [
  {
    id: 'sos-1',
    alertCode: 'SOS-8765-ABC',
    status: 'ACTIVE',
    staffName: 'Alice Johnson',
    staffId: '8765',
    avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
    address: '123 Main St, Springfield',
    timeAgo: '2 minutes ago',
    isUrgent: true,
  },
  {
    id: 'sos-2',
    alertCode: 'SOS-3210-XYZ',
    status: 'ACTIVE',
    staffName: 'Bob Williams',
    staffId: '3210',
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
    address: '456 Oak Ave, Shelbyville',
    timeAgo: '5 minutes ago',
    isUrgent: true,
  },
  {
    id: 'sos-3',
    alertCode: 'SOS-9912-DEF',
    status: 'ACTIVE',
    staffName: 'Carol Davis',
    staffId: '9912',
    avatarUrl: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150',
    address: '789 Pine Rd, Capital City',
    timeAgo: '8 minutes ago',
    isUrgent: true,
  },
];

export const mockFacilities: EmergencyFacility[] = [
  { id: 'f-1', name: 'City General Hospital', type: 'Hospital', distance: '2.5 km' },
  { id: 'f-2', name: 'Downtown Police Station', type: 'Police Station', distance: '1.8 km' },
  { id: 'f-3', name: "St. Mary's Clinic", type: 'Hospital', distance: '4.1 km' },
];

export const mockSosStats: SosStats = {
  activeAlertsCount: 3,
  avgResponseMin: 2.3,
  systemStatus: 'All Systems Operational',
};

export const fetchSosAlerts = async (): Promise<SosAlertItem[]> => {
  return new Promise((resolve) => {
    setTimeout(() => resolve(mockSosAlerts), 300);
  });
};

export const fetchFacilities = async (): Promise<EmergencyFacility[]> => {
  return new Promise((resolve) => {
    setTimeout(() => resolve(mockFacilities), 200);
  });
};

export const fetchSosStats = async (): Promise<SosStats> => {
  return new Promise((resolve) => {
    setTimeout(() => resolve(mockSosStats), 200);
  });
};

export const acknowledgeSosAlertRequest = async (id: string): Promise<void> => {
  return new Promise((resolve) => setTimeout(resolve, 400));
};

export const dispatchPoliceRequest = async (id: string): Promise<void> => {
  return new Promise((resolve) => setTimeout(resolve, 500));
};

export const dispatchMedicalRequest = async (id: string): Promise<void> => {
  return new Promise((resolve) => setTimeout(resolve, 500));
};
