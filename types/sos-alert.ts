export interface SosAlertItem {
  id: string;
  alertCode: string;
  status: 'ACTIVE' | 'RESOLVED' | 'ACKNOWLEDGED';
  staffName: string;
  staffId: string;
  avatarUrl: string;
  address: string;
  timeAgo: string;
  isUrgent: boolean;
}

export interface EmergencyFacility {
  id: string;
  name: string;
  type: 'Hospital' | 'Police Station';
  distance: string;
}

export interface SosStats {
  activeAlertsCount: number;
  avgResponseMin: number;
  systemStatus: 'All Systems Operational' | 'Degraded';
}
