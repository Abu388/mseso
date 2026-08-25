import { AlertLogItem } from '@/types/alerts-log';

export const mockAlertsLog: AlertLogItem[] = [
  {
    id: 'alt-1',
    staffName: 'Alex Johnson',
    targetStaffIds: ['staff-all'],
    popupTitle: 'Security Alert Detected Nearby',
    popupDescription: 'Security threat detected in the vicinity. All staff should take precautionary measures immediately.',
    dateSent: 'Oct 11 2025 \u2022 10:42 AM',
    status: 'Active',
    priority: 'Major',
    mode: 'Polling',
    deliveryChannels: ['Push', 'SMS'],
    details: {
      incidentTitle: 'Civil Unrest Alert',
      incidentBody: 'Avoid downtown area due to civil unrest. Alternative routes recommended.',
      timestamp: '10:42 AM \u2022 October 11, 2025 \u2022 High Risk',
      recommendationTitle: 'Safety Recommendations',
      recommendationBody: 'Stay indoors until further notice. Contact HR for emergency check-in.',
      summaryTitle: 'Incident Summary',
      summaryBody: 'Security teams are monitoring the situation. Updates will follow shortly.',
      latitude: 6.5244,
      longitude: 3.3792
    },
    pollingQuestions: [
      {
        id: 'q-1',
        questionText: 'Are you safe?',
        options: [
          { value: 'safe', label: 'Yes, I am safe' },
          { value: 'help', label: 'No, I need help' },
          { value: 'away', label: 'Not in the area' }
        ]
      }
    ],
    responses: [
      { staffId: 's-1', staffName: 'Maria Santos', questionId: 'q-1', selectedOption: 'safe', respondedAt: '10:44 AM' },
      { staffId: 's-2', staffName: 'James Okonkwo', questionId: 'q-1', selectedOption: 'safe', respondedAt: '10:45 AM' },
      { staffId: 's-3', staffName: 'Priya Sharma', questionId: 'q-1', selectedOption: 'help', respondedAt: '10:46 AM' },
      { staffId: 's-4', staffName: 'Carlos Mendez', questionId: 'q-1', selectedOption: 'away', respondedAt: '10:47 AM' },
      { staffId: 's-5', staffName: 'Fatima Al-Hassan', questionId: 'q-1', selectedOption: 'safe', respondedAt: '10:48 AM' },
    ]
  },
  {
    id: 'alt-2',
    staffName: 'Sarah Williams',
    targetStaffIds: ['staff-field'],
    popupTitle: 'Severe Weather Warning',
    popupDescription: 'Dangerous weather conditions approaching. Immediate shelter required for all outdoor personnel.',
    dateSent: 'Oct 12 2025 \u2022 08:15 AM',
    status: 'Delivered',
    priority: 'Critical',
    mode: 'Standard',
    deliveryChannels: ['Push', 'SMS', 'Email'],
    details: {
      incidentTitle: 'Severe Weather Warning',
      incidentBody: 'High velocity winds reported near sector 4. All outdoor operations suspended.',
      timestamp: '08:15 AM \u2022 October 12, 2025 \u2022 Critical Risk',
      recommendationTitle: 'Safety Recommendations',
      recommendationBody: 'Seek shelter immediately. Do not leave building until all-clear is issued.',
      summaryTitle: 'Incident Summary',
      summaryBody: 'Emergency response teams dispatched. Wind speed exceeding 80 km/h in affected zones.',
      latitude: 6.4531,
      longitude: 3.3958
    }
  },
  {
    id: 'alt-3',
    staffName: 'Michael Chen',
    targetStaffIds: ['staff-security'],
    popupTitle: 'Perimeter Breach Detected',
    popupDescription: 'Unauthorized access attempt at North Gate. Security response teams activated.',
    dateSent: 'Oct 13 2025 \u2022 02:30 PM',
    status: 'Active',
    priority: 'Major',
    mode: 'Polling',
    deliveryChannels: ['Push'],
    details: {
      incidentTitle: 'Perimeter Breach Alert',
      incidentBody: 'Unauthorized access attempt detected at North Gate. Security team responding.',
      timestamp: '02:30 PM \u2022 October 13, 2025 \u2022 Medium Risk',
      recommendationTitle: 'Safety Recommendations',
      recommendationBody: 'Avoid North Gate area. Report any suspicious activity immediately.',
      summaryTitle: 'Incident Summary',
      summaryBody: 'CCTV footage being reviewed. All staff advised to remain vigilant.',
      latitude: 6.5841,
      longitude: 3.3286
    },
    pollingQuestions: [
      {
        id: 'q-2',
        questionText: 'Can you confirm your location?',
        options: [
          { value: 'onsite', label: 'On-site' },
          { value: 'remote', label: 'Working remotely' },
          { value: 'commute', label: 'Currently commuting' }
        ]
      },
      {
        id: 'q-3',
        questionText: 'Do you need assistance?',
        options: [
          { value: 'acknowledge', label: 'Acknowledge' },
          { value: 'escalate', label: 'Escalate to manager' }
        ]
      }
    ],
    responses: [
      { staffId: 's-6', staffName: 'Lin Wei', questionId: 'q-2', selectedOption: 'onsite', respondedAt: '02:32 PM' },
      { staffId: 's-7', staffName: 'Anna Petrova', questionId: 'q-2', selectedOption: 'remote', respondedAt: '02:33 PM' },
      { staffId: 's-6', staffName: 'Lin Wei', questionId: 'q-3', selectedOption: 'acknowledge', respondedAt: '02:32 PM' },
      { staffId: 's-7', staffName: 'Anna Petrova', questionId: 'q-3', selectedOption: 'escalate', respondedAt: '02:34 PM' },
      { staffId: 's-8', staffName: 'Tom Bradley', questionId: 'q-2', selectedOption: 'commute', respondedAt: '02:35 PM' },
      { staffId: 's-8', staffName: 'Tom Bradley', questionId: 'q-3', selectedOption: 'acknowledge', respondedAt: '02:35 PM' },
    ]
  },
  {
    id: 'alt-4',
    staffName: 'Emily Rodriguez',
    targetStaffIds: ['staff-all'],
    popupTitle: 'Chemical Spill Alert',
    popupDescription: 'Chemical hazard detected in Lab 5. Evacuation procedures activated for affected zone.',
    dateSent: 'Oct 14 2025 \u2022 11:00 AM',
    status: 'Closed',
    priority: 'Critical',
    mode: 'Standard',
    deliveryChannels: ['Push', 'SMS', 'Email'],
    details: {
      incidentTitle: 'Chemical Spill in Lab 5',
      incidentBody: 'Chemical spill detected in Lab 5. Evacuation in progress.',
      timestamp: '11:00 AM \u2022 October 14, 2025 \u2022 High Risk',
      recommendationTitle: 'Safety Recommendations',
      recommendationBody: 'Evacuate Lab 5 immediately. Use designated emergency exits only.',
      summaryTitle: 'Incident Summary',
      summaryBody: 'Hazmat team on site. Area has been contained and decontamination underway.',
      latitude: 6.4474,
      longitude: 3.4067
    }
  },
  {
    id: 'alt-5',
    staffName: 'David Kim',
    targetStaffIds: ['staff-hr'],
    popupTitle: 'Routine Facility Inspection',
    popupDescription: 'Scheduled facility inspection for Building C. All staff to cooperate with inspection team.',
    dateSent: 'Oct 15 2025 \u2022 09:00 AM',
    status: 'Active',
    priority: 'Average',
    mode: 'Polling',
    deliveryChannels: ['Push', 'Email'],
    details: {
      incidentTitle: 'Scheduled Facility Inspection',
      incidentBody: 'Routine inspection of Building C. No immediate concerns reported.',
      timestamp: '09:00 AM \u2022 October 15, 2025 \u2022 Low Risk',
      recommendationTitle: 'Safety Recommendations',
      recommendationBody: 'Maintain normal operations. Report any unusual findings.',
      summaryTitle: 'Incident Summary',
      summaryBody: 'Inspection completed. All systems nominal. No action required.',
      latitude: 6.5158,
      longitude: 3.3896
    },
    pollingQuestions: [
      {
        id: 'q-4',
        questionText: 'Have you completed the pre-inspection checklist?',
        options: [
          { value: 'yes', label: 'Yes' },
          { value: 'no', label: 'No' }
        ]
      }
    ],
    responses: [
      { staffId: 's-9', staffName: 'Rachel Green', questionId: 'q-4', selectedOption: 'yes', respondedAt: '09:05 AM' },
      { staffId: 's-10', staffName: 'Oscar Martinez', questionId: 'q-4', selectedOption: 'yes', respondedAt: '09:06 AM' },
      { staffId: 's-11', staffName: 'Phoebe Buffay', questionId: 'q-4', selectedOption: 'no', respondedAt: '09:08 AM' },
    ]
  }
];

export const fetchAlertsLog = async (): Promise<AlertLogItem[]> => {
  return new Promise((resolve) => {
    setTimeout(() => resolve(mockAlertsLog), 300);
  });
};

export const deleteAlertRequest = async (id: string): Promise<void> => {
  return new Promise((resolve) => setTimeout(resolve, 400));
};

export const revokeAlertRequest = async (id: string): Promise<void> => {
  return new Promise((resolve) => setTimeout(resolve, 400));
};

export const updateAlertRequest = async (alert: AlertLogItem): Promise<AlertLogItem> => {
  return new Promise((resolve) => setTimeout(() => resolve(alert), 400));
};
