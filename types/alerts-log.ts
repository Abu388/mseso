import { AlertMode, DeliveryChannel, PriorityLevel } from './alert';

export type AlertPriority = 'Major' | 'Critical' | 'Minor' | 'Average';

export type AlertStatus = 'Active' | 'Delivered' | 'Revoked' | 'Failed' | 'Closed';

export interface AlertLogDetail {
  incidentTitle: string;
  incidentBody: string;
  timestamp: string;
  recommendationTitle: string;
  recommendationBody: string;
  summaryTitle: string;
  summaryBody: string;
  latitude: number;
  longitude: number;
}

export interface AlertPollingOption {
  value: string;
  label: string;
}

export interface AlertPollingQuestion {
  id: string;
  questionText: string;
  options: AlertPollingOption[];
}

export interface AlertResponse {
  staffId: string;
  staffName: string;
  questionId: string;
  selectedOption: string;
  respondedAt: string;
}

export interface AlertLogItem {
  id: string;
  staffName: string;
  targetStaffIds: string[];
  popupTitle: string;
  popupDescription: string;
  dateSent: string;
  status: AlertStatus;
  priority: AlertPriority;
  mode: AlertMode;
  deliveryChannels: DeliveryChannel[];
  details: AlertLogDetail;
  pollingQuestions?: AlertPollingQuestion[];
  responses?: AlertResponse[];
}
