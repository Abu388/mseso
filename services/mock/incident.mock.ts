import { Incident } from '@/types/incident';

const mockIncidents: Incident[] = [
  {
    id: 'INC-001',
    date: '2026-10-07',
    time: '14:15',
    type: 'Technical',
    severity: 'Critical',
    location: 'Web Portal',
    description: 'Discover page glitching when scrolled down on mobile devices',
    status: 'Investigating',
    assignedTo: 'Alex Kim',
    lastUpdate: 'Oct 30, 4:15 PM'
  },
  {
    id: 'INC-002',
    date: '2026-10-06',
    time: '09:30',
    type: 'Environmental',
    severity: 'Major',
    location: 'Warehouse B',
    description: 'Sensor offline in Warehouse B - Zone 3, no temperature readings',
    status: 'Open',
    assignedTo: null,
    lastUpdate: 'Oct 30, 2:30 PM'
  },
  {
    id: 'INC-003',
    date: '2026-10-05',
    time: '16:00',
    type: 'Technical',
    severity: 'Major',
    location: 'Checkout Flow',
    description: 'Error after payment page submission, users unable to complete orders',
    status: 'Fixing',
    assignedTo: 'Jamie Chen',
    lastUpdate: 'Oct 29, 10:00 AM'
  },
  {
    id: 'INC-004',
    date: '2026-10-04',
    time: '22:00',
    type: 'Security',
    severity: 'Critical',
    location: 'Data Center',
    description: 'Unauthorized access attempt detected on Server A, multiple failed logins',
    status: 'Investigating',
    assignedTo: 'Alex Kim',
    lastUpdate: 'Oct 28, 10:00 PM'
  },
  {
    id: 'INC-005',
    date: '2026-10-07',
    time: '08:00',
    type: 'Safety',
    severity: 'Critical',
    location: 'Lab 5',
    description: 'Chemical spill in Lab 5, area cordoned off awaiting cleanup team',
    status: 'Fixing',
    assignedTo: 'Chris Green',
    lastUpdate: 'Oct 30, 10:00 AM'
  }
];

export const fetchMockIncidents = async (): Promise<Incident[]> => {
  return new Promise((resolve) => {
    setTimeout(() => resolve(mockIncidents), 400);
  });
};
