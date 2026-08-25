export type IncidentStatus = 'Investigating' | 'Open' | 'Fixing' | 'Resolved' | 'Closed';
export type IncidentSeverity = 'Critical' | 'Major' | 'Minor' | 'Low';
export type IncidentType = 'Technical' | 'Environmental' | 'Security' | 'Safety' | 'Other';

export interface Incident {
  id: string;
  date: string;
  time: string;
  type: IncidentType;
  severity: IncidentSeverity;
  location: string;
  description: string;
  status: IncidentStatus;
  assignedTo: string | null;
  attachments?: FileList | null;
  lastUpdate: string;
}
