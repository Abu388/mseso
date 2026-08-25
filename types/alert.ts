export type AlertMode = 'Standard' | 'Polling';
export type PriorityLevel = 'Critical' | 'Major' | 'Minor' | 'Average';
export type DeliveryChannel = 'SMS' | 'Push' | 'Email';

export interface PollingOption {
  value: string;
  label: string;
}

export interface PollingQuestionItem {
  id: string;
  questionText: string;
  presetTemplate: string;
  options: string[];
  responseOptions: PollingOption[];
}

export interface CreateAlertFormValues {
  mode: AlertMode;
  targetStaffIds: string[];
  popupTitle: string;
  priority: PriorityLevel;
  popupDescription: string;
  mobileDisplay: {
    incidentTitle: string;
    incidentBody: string;
    timestampMetadata: string;
    recommendationTitle: string;
    recommendationBody: string;
    summaryTitle: string;
    summaryBody: string;
  };
  attachmentFile?: File | null;
  deliveryChannels: DeliveryChannel[];
  pollingQuestions?: PollingQuestionItem[];
}

export interface CreateAlertResponse {
  success: boolean;
  alertId: string;
  timestamp: string;
}
