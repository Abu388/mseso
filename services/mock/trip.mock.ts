import { Trip, AssignableUser } from '@/types/trip';

export const mockUsersList: AssignableUser[] = [
  { id: 'u1', name: 'Ava Johnson', email: 'ava.johnson@example.com', role: 'Security Lead', initials: 'AJ' },
  { id: 'u2', name: 'Liam Patel', email: 'liam.patel@example.com', role: 'Field Agent', initials: 'LP' },
  { id: 'u3', name: 'Sophia Chen', email: 'sophia.chen@example.com', role: 'Analyst', initials: 'SC' },
  { id: 'u4', name: 'Noah Williams', email: 'noah.williams@example.com', role: 'Coordinator', initials: 'NW' },
  { id: 'u5', name: 'Mia Rodriguez', email: 'mia.rodriguez@example.com', role: 'Medic', initials: 'MR' },
  { id: 'u6', name: 'Ethan Smith', email: 'ethan.smith@example.com', role: 'Driver', initials: 'ES' }
];

export const mockTripsList: Trip[] = [
  {
    id: 1,
    title: 'Addis HQ → Adama Branch Inspection',
    start_label: 'Addis Ababa',
    end_label: 'Adama',
    start_date: '2025-10-12',
    end_date: '2025-10-17',
    description: 'Routine safety inspection of the Adama branch facility and perimeter.',
    risk_level: 'LOW',
    worker_ids: [1, 2, 3, 4, 5]
  },
  {
    id: 2,
    title: 'Bahir Dar Warehouse Safety Audit',
    start_label: 'Bahir Dar',
    end_label: 'Adama',
    start_date: '2025-10-12',
    end_date: '2025-10-17',
    description: 'Audit warehouse safety protocols and inventory compliance.',
    risk_level: 'MEDIUM',
    worker_ids: [1, 2, 3, 4, 5]
  },
  {
    id: 3,
    title: 'Warehouse Safety Audit',
    start_label: 'Addis Ababa',
    end_label: 'Bahir Dar',
    start_date: '2025-10-15',
    end_date: '2025-10-22',
    description: 'Comprehensive safety audit of northern warehouse facilities.',
    risk_level: 'HIGH',
    worker_ids: [1, 2, 3]
  },
  {
    id: 4,
    title: 'Southern Region Supply Delivery',
    start_label: 'Bahir Dar',
    end_label: 'Adama',
    start_date: '2025-10-12',
    end_date: '2025-10-17',
    description: null,
    risk_level: 'LOW',
    worker_ids: [1, 2, 3, 4, 5]
  }
];

export const fetchMockTrips = async (): Promise<Trip[]> => {
  return new Promise((resolve) => setTimeout(() => resolve(mockTripsList), 400));
};
