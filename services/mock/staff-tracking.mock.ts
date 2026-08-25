import { StaffMember, TripTelemetry, GeofenceAlert, GeofenceZone, HistoricalTrip, StaffTrackingData } from '@/types/staff-tracking';

export const mockStaffList: StaffMember[] = [
  { id: 's1', name: 'Semaria Nigusie', initials: 'SN', role: 'Field Agent', lastUpdate: '1 min ago', status: 'Online', coordinates: { lat: 9.0192, lng: 38.7525 } }, // Addis Ababa HQ
  { id: 's2', name: 'Alice Johnson', initials: 'AJ', role: 'Security Lead', lastUpdate: '2 min ago', status: 'Online', coordinates: { lat: 8.5400, lng: 39.2700 } }, // Adama
  { id: 's3', name: 'Bob Williams', initials: 'BW', role: 'Driver', lastUpdate: '10 min ago', status: 'On Trip', coordinates: { lat: 7.0504, lng: 38.4955 } }, // Hawassa
  { id: 's4', name: 'Carol White', initials: 'CW', role: 'Analyst', lastUpdate: '28 min ago', status: 'Offline', coordinates: { lat: 11.5742, lng: 37.3614 } }, // Bahir Dar
  { id: 's5', name: 'David Green', initials: 'DG', role: 'Medic', lastUpdate: '5 min ago', status: 'Online', coordinates: { lat: 12.6030, lng: 37.4521 } }, // Gondar
  { id: 's6', name: 'Eva Martinez', initials: 'EM', role: 'Coordinator', lastUpdate: '15 min ago', status: 'On Trip', coordinates: { lat: 13.4967, lng: 39.4768 } }, // Mekelle
  { id: 's7', name: 'Frank Lee', initials: 'FL', role: 'Field Agent', lastUpdate: '45 min ago', status: 'Offline', coordinates: { lat: 9.6009, lng: 41.8501 } }, // Dire Dawa
  { id: 's8', name: 'Grace Kim', initials: 'GK', role: 'Security Lead', lastUpdate: '3 min ago', status: 'Online', coordinates: { lat: 9.3129, lng: 42.1258 } }, // Harar
  { id: 's9', name: 'Hassan Ali', initials: 'HA', role: 'Driver', lastUpdate: '20 min ago', status: 'On Trip', coordinates: { lat: 7.6734, lng: 36.8344 } }, // Jimma
  { id: 's10', name: 'Irene Berhanu', initials: 'IB', role: 'Field Agent', lastUpdate: '7 min ago', status: 'Online', coordinates: { lat: 11.1300, lng: 39.6300 } }, // Dessie
  { id: 's11', name: 'James Okafor', initials: 'JO', role: 'Medic', lastUpdate: '12 min ago', status: 'Online', coordinates: { lat: 8.7523, lng: 38.9785 } }, // Bishoftu
  { id: 's12', name: 'Kalkidan Tesfaye', initials: 'KT', role: 'Analyst', lastUpdate: '1 hr ago', status: 'Offline', coordinates: { lat: 9.6800, lng: 39.5300 } }, // Debre Birhan
  { id: 's13', name: 'Liam Chen', initials: 'LC', role: 'Driver', lastUpdate: '8 min ago', status: 'On Trip', coordinates: { lat: 6.0333, lng: 37.5500 } }, // Arba Minch
  { id: 's14', name: 'Meron Alemayehu', initials: 'MA', role: 'Coordinator', lastUpdate: '4 min ago', status: 'Online', coordinates: { lat: 9.3500, lng: 42.8000 } }, // Jigjiga
  { id: 's15', name: 'Nathan Bekele', initials: 'NB', role: 'Field Agent', lastUpdate: '30 min ago', status: 'Offline', coordinates: { lat: 10.0667, lng: 34.5333 } }, // Assosa
  { id: 's16', name: 'Olivia Mensah', initials: 'OM', role: 'Security Lead', lastUpdate: '6 min ago', status: 'Online', coordinates: { lat: 8.2500, lng: 34.5833 } }, // Gambela
  { id: 's17', name: 'Peter Tadesse', initials: 'PT', role: 'Driver', lastUpdate: '25 min ago', status: 'On Trip', coordinates: { lat: 11.7936, lng: 41.0086 } }, // Semera
  { id: 's18', name: 'Queen Balcha', initials: 'QB', role: 'Field Agent', lastUpdate: '2 min ago', status: 'Online', coordinates: { lat: 9.0833, lng: 36.5500 } }, // Nekemte
  { id: 's19', name: 'Rahel Solomon', initials: 'RS', role: 'Medic', lastUpdate: '18 min ago', status: 'Online', coordinates: { lat: 7.2000, lng: 38.6000 } }, // Shashamane
  { id: 's20', name: 'Samuel Girma', initials: 'SG', role: 'Coordinator', lastUpdate: '50 min ago', status: 'Offline', coordinates: { lat: 6.4100, lng: 38.3100 } }, // Dilla
  { id: 's21', name: 'Tigist Haile', initials: 'TH', role: 'Field Agent', lastUpdate: '11 min ago', status: 'Online', coordinates: { lat: 11.0800, lng: 39.7400 } }, // Kombolcha
  { id: 's22', name: 'Usman Abdullahi', initials: 'UA', role: 'Driver', lastUpdate: '35 min ago', status: 'On Trip', coordinates: { lat: 6.8600, lng: 37.7600 } }, // Sodo
  { id: 's23', name: 'Veronica Dinku', initials: 'VD', role: 'Analyst', lastUpdate: '9 min ago', status: 'Online', coordinates: { lat: 10.3300, lng: 37.7300 } }, // Debre Markos
  { id: 's24', name: 'Wondimu Kassahun', initials: 'WK', role: 'Security Lead', lastUpdate: '14 min ago', status: 'Online', coordinates: { lat: 7.1200, lng: 39.9900 } }, // Robe
  { id: 's25', name: 'Ximena Lopez', initials: 'XL', role: 'Field Agent', lastUpdate: '22 min ago', status: 'Offline', coordinates: { lat: 14.1300, lng: 38.7200 } }, // Axum
];

const mockTelemetryData: TripTelemetry[] = [
  { staffId: 's1', staffName: 'Semaria Nigusie', distanceCoveredKm: 12.5, durationFormatted: '45m', lastUpdateAgo: '1 min ago' },
  { staffId: 's2', staffName: 'Alice Johnson', distanceCoveredKm: 8.3, durationFormatted: '30m', lastUpdateAgo: '2 min ago' },
  { staffId: 's3', staffName: 'Bob Williams', distanceCoveredKm: 800.1, durationFormatted: '7h 0m', lastUpdateAgo: '10 min ago' },
  { staffId: 's4', staffName: 'Carol White', distanceCoveredKm: 0, durationFormatted: '0m', lastUpdateAgo: '28 min ago' },
  { staffId: 's5', staffName: 'David Green', distanceCoveredKm: 25.8, durationFormatted: '1h 15m', lastUpdateAgo: '5 min ago' },
  { staffId: 's6', staffName: 'Eva Martinez', distanceCoveredKm: 450.0, durationFormatted: '5h 30m', lastUpdateAgo: '15 min ago' },
  { staffId: 's7', staffName: 'Frank Lee', distanceCoveredKm: 0, durationFormatted: '0m', lastUpdateAgo: '45 min ago' },
  { staffId: 's8', staffName: 'Grace Kim', distanceCoveredKm: 15.2, durationFormatted: '1h 0m', lastUpdateAgo: '3 min ago' },
  { staffId: 's9', staffName: 'Hassan Ali', distanceCoveredKm: 320.5, durationFormatted: '4h 0m', lastUpdateAgo: '20 min ago' },
  { staffId: 's10', staffName: 'Irene Berhanu', distanceCoveredKm: 5.1, durationFormatted: '20m', lastUpdateAgo: '7 min ago' },
  { staffId: 's11', staffName: 'James Okafor', distanceCoveredKm: 18.9, durationFormatted: '55m', lastUpdateAgo: '12 min ago' },
  { staffId: 's12', staffName: 'Kalkidan Tesfaye', distanceCoveredKm: 0, durationFormatted: '0m', lastUpdateAgo: '1 hr ago' },
  { staffId: 's13', staffName: 'Liam Chen', distanceCoveredKm: 275.0, durationFormatted: '3h 30m', lastUpdateAgo: '8 min ago' },
  { staffId: 's14', staffName: 'Meron Alemayehu', distanceCoveredKm: 10.4, durationFormatted: '40m', lastUpdateAgo: '4 min ago' },
  { staffId: 's15', staffName: 'Nathan Bekele', distanceCoveredKm: 0, durationFormatted: '0m', lastUpdateAgo: '30 min ago' },
  { staffId: 's16', staffName: 'Olivia Mensah', distanceCoveredKm: 22.7, durationFormatted: '1h 10m', lastUpdateAgo: '6 min ago' },
  { staffId: 's17', staffName: 'Peter Tadesse', distanceCoveredKm: 190.3, durationFormatted: '2h 45m', lastUpdateAgo: '25 min ago' },
  { staffId: 's18', staffName: 'Queen Balcha', distanceCoveredKm: 7.6, durationFormatted: '25m', lastUpdateAgo: '2 min ago' },
  { staffId: 's19', staffName: 'Rahel Solomon', distanceCoveredKm: 30.1, durationFormatted: '1h 30m', lastUpdateAgo: '18 min ago' },
  { staffId: 's20', staffName: 'Samuel Girma', distanceCoveredKm: 0, durationFormatted: '0m', lastUpdateAgo: '50 min ago' },
  { staffId: 's21', staffName: 'Tigist Haile', distanceCoveredKm: 14.3, durationFormatted: '50m', lastUpdateAgo: '11 min ago' },
  { staffId: 's22', staffName: 'Usman Abdullahi', distanceCoveredKm: 410.8, durationFormatted: '5h 0m', lastUpdateAgo: '35 min ago' },
  { staffId: 's23', staffName: 'Veronica Dinku', distanceCoveredKm: 9.2, durationFormatted: '35m', lastUpdateAgo: '9 min ago' },
  { staffId: 's24', staffName: 'Wondimu Kassahun', distanceCoveredKm: 19.5, durationFormatted: '1h 5m', lastUpdateAgo: '14 min ago' },
  { staffId: 's25', staffName: 'Ximena Lopez', distanceCoveredKm: 0, durationFormatted: '0m', lastUpdateAgo: '22 min ago' },
];

export const mockTelemetryMap: Record<string, TripTelemetry> = Object.fromEntries(
  mockTelemetryData.map((t) => [t.staffId, t])
);

export const mockAlerts: GeofenceAlert[] = [
  { id: 'a1', message: 'Entered restricted zone B (Mekelle Sector)', timestamp: '10:30 AM', severity: 'high' },
  { id: 'a2', message: 'Approaching warning zone A (Afar Corridor)', timestamp: '10:15 AM', severity: 'medium' },
  { id: 'a3', message: 'Left safe zone perimeter (Hawassa Station)', timestamp: '09:45 AM', severity: 'low' },
];

export const mockZones: GeofenceZone[] = [
  { id: 'z1', name: 'Alert Zone A - Afar Corridor', center: [11.7936, 41.0086], radius: 15000, type: 'warning' },
  { id: 'z2', name: 'Restricted Zone B - North Sector', center: [13.4967, 39.4768], radius: 12000, type: 'restricted' },
  { id: 'z3', name: 'Safety Perimeter - Hawassa Hub', center: [7.0504, 38.4955], radius: 8000, type: 'warning' },
];

const mockHistoryByStaff: Record<string, HistoricalTrip[]> = {
  s1: [
    { id: 'h1', date: '2024-07-20', duration: '2h 0m', distance: '12 km', origin: 'HQ Addis Ababa', destination: 'Bole Office Tower' },
    { id: 'h2', date: '2024-07-18', duration: '4h 30m', distance: '45 km', origin: 'Addis Ababa', destination: 'Adama' },
  ],
  s2: [
    { id: 'h3', date: '2024-07-15', duration: '1h 15m', distance: '8 km', origin: 'Adama Center', destination: 'Wonji Sugar Base' },
  ],
  s3: [
    { id: 'h4', date: '2024-07-20', duration: '2h 0m', distance: '12 km', origin: 'Hawassa Hub', destination: 'Shashamane' },
    { id: 'h5', date: '2024-07-18', duration: '4h 30m', distance: '45 km', origin: 'Hawassa', destination: 'Dilla' },
    { id: 'h6', date: '2024-07-15', duration: '1h 15m', distance: '8 km', origin: 'South Campus', destination: 'Field Lab 2' },
    { id: 'h7', date: '2024-07-12', duration: '6h 0m', distance: '120 km', origin: 'Hawassa', destination: 'Sodo' },
  ],
  s4: [
    { id: 'h7b', date: '2024-07-22', duration: '3h 30m', distance: '75 km', origin: 'Bahir Dar Base', destination: 'Gondar' },
  ],
  s5: [
    { id: 'h8', date: '2024-07-19', duration: '3h 0m', distance: '30 km', origin: 'Gondar Hospital', destination: 'North Field Base' },
  ],
  s6: [
    { id: 'h9', date: '2024-07-20', duration: '5h 0m', distance: '95 km', origin: 'Mekelle Post', destination: 'Adigrat Hub' },
    { id: 'h10', date: '2024-07-17', duration: '2h 30m', distance: '35 km', origin: 'Mekelle', destination: 'Wukro' },
  ],
  s7: [
    { id: 'h10b', date: '2024-07-19', duration: '1h 45m', distance: '55 km', origin: 'Dire Dawa HQ', destination: 'Harar Gate' },
  ],
  s8: [
    { id: 'h11', date: '2024-07-21', duration: '1h 30m', distance: '18 km', origin: 'Harar Security Base', destination: 'East Outpost' },
  ],
  s9: [
    { id: 'h12', date: '2024-07-20', duration: '6h 0m', distance: '200 km', origin: 'Jimma Center', destination: 'Agaro Outpost' },
    { id: 'h13', date: '2024-07-16', duration: '3h 0m', distance: '85 km', origin: 'Jimma', destination: 'Bonga' },
  ],
  s13: [
    { id: 'h14', date: '2024-07-19', duration: '4h 0m', distance: '150 km', origin: 'Arba Minch Hub', destination: 'Jinka Base' },
  ],
  s14: [
    { id: 'h14b', date: '2024-07-21', duration: '2h 30m', distance: '65 km', origin: 'Jigjiga Outpost', destination: 'Wajaale Border' },
  ],
  s16: [
    { id: 'h15', date: '2024-07-21', duration: '2h 0m', distance: '25 km', origin: 'Gambela Base', destination: 'Itang Station' },
    { id: 'h16', date: '2024-07-18', duration: '1h 0m', distance: '10 km', origin: 'Gambela Airport', destination: 'UN Logistics Base' },
  ],
  s17: [
    { id: 'h17', date: '2024-07-20', duration: '5h 30m', distance: '180 km', origin: 'Semera Junction', destination: 'Awash Terminal' },
  ],
  s22: [
    { id: 'h18', date: '2024-07-19', duration: '7h 0m', distance: '350 km', origin: 'Sodo Station', destination: 'Arba Minch' },
    { id: 'h19', date: '2024-07-14', duration: '4h 0m', distance: '120 km', origin: 'Sodo', destination: 'Hawassa' },
  ],
};

export const fetchLiveStaffTracking = async (): Promise<StaffTrackingData> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        staff: mockStaffList,
        telemetryMap: mockTelemetryMap,
        alerts: mockAlerts,
        zones: mockZones,
        historyMap: mockHistoryByStaff,
      });
    }, 300);
  });
};
