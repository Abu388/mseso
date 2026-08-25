import { DashboardPageData, MapLocationPoint, MapLayer, StatMetric } from '@/types/dashboard';

const mockMetrics: StatMetric[] = [
  { id: 'm1', label: 'Active Staffs', iconName: 'Users', value: '25', subtitle: 'Online now', color: 'text-blue-600', trend: { value: 12, isPositive: true, label: 'from last week' } },
  { id: 'm2', label: 'Active Incidents', iconName: 'TriangleAlert', value: '8', subtitle: 'High priority: 3', color: 'text-orange-500', trend: { value: 5, isPositive: false, label: 'from yesterday' } },
  { id: 'm3', label: 'SOS Alerts (24h)', iconName: 'Radio', value: '2', subtitle: 'Unresolved', color: 'text-yellow-500', trend: { value: 50, isPositive: true, label: 'from last week' } },
  { id: 'm4', label: 'Ongoing Trips', iconName: 'MapPin', value: '34', subtitle: 'Managed by platform', color: 'text-blue-600', trend: { value: 8, isPositive: true, label: 'from last week' } },
  { id: 'm5', label: 'Avg. Response Time', iconName: 'Clock', value: '12 min', subtitle: 'Past 7 days', color: 'text-green-600', trend: { value: 18, isPositive: true, label: 'improvement' } }
];

const mockMapLayersConfig: MapLayer[] = [
  { key: 'incidents', label: 'Incidents', dotColor: 'bg-red-500', isChecked: true },
  { key: 'staff', label: 'Staff', dotColor: 'bg-blue-500', isChecked: true },
  { key: 'alerts', label: 'Alerts', dotColor: 'bg-yellow-500', isChecked: false },
  { key: 'hospitals', label: 'Hospitals', dotColor: 'bg-green-500', isChecked: false },
  { key: 'police', label: 'Police', dotColor: 'bg-purple-600', isChecked: false },
  { key: 'hotels', label: 'Hotels', dotColor: 'bg-pink-500', isChecked: false },
  { key: 'gasStations', label: 'Gas Stations', dotColor: 'bg-cyan-500', isChecked: false },
  { key: 'pharmacies', label: 'Pharmacies', dotColor: 'bg-teal-500', isChecked: false },
  { key: 'ngos', label: 'NGOs', dotColor: 'bg-indigo-500', isChecked: false },
  { key: 'emergency', label: 'Emergency Support', dotColor: 'bg-orange-500', isChecked: false }
];

const mockMapData: MapLocationPoint[] = [
  { id: 'l1', lat: 11.5, lng: 37.3, label: 'Active Incident', dotColor: 'bg-red-500', type: 'incidents' },
  { id: 'l2', lat: 9.0, lng: 38.7, label: 'Active Staff Member', dotColor: 'bg-blue-500', type: 'staff' },
  { id: 'l3', lat: 10.3, lng: 40.5, label: 'SOS Alert Location', dotColor: 'bg-yellow-500', type: 'alerts' },
  { id: 'l4', lat: 14.5, lng: 44.7, label: 'Emergency Support Station', dotColor: 'bg-orange-500', type: 'emergency' },
  { id: 'l5', lat: 9.3, lng: 42.1, label: 'Regional Hospital', dotColor: 'bg-green-500', type: 'hospitals' }
];

export const fetchMockDashboardData = async (): Promise<DashboardPageData> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        metrics: mockMetrics,
        mapData: mockMapData,
        mapLayersConfig: mockMapLayersConfig
      });
    }, 600);
  });
};
