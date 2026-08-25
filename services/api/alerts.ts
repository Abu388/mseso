import { apiClient } from '@/lib/api';
import type { ApiResponse } from '@/types/staff-tracking-api';
import type { CreateAlertFormValues, CreateAlertResponse } from '@/types/alert';
import type { AlertLogItem } from '@/types/alerts-log';

export async function createAlert(data: CreateAlertFormValues): Promise<CreateAlertResponse> {
  const formData = new FormData();

  formData.append('mode', data.mode);
  formData.append('targetStaffIds', JSON.stringify(data.targetStaffIds));
  formData.append('popupTitle', data.popupTitle);
  formData.append('priority', data.priority);
  formData.append('popupDescription', data.popupDescription);
  formData.append('mobileDisplay', JSON.stringify(data.mobileDisplay));
  formData.append('deliveryChannels', JSON.stringify(data.deliveryChannels));

  if (data.pollingQuestions && data.pollingQuestions.length > 0) {
    formData.append('pollingQuestions', JSON.stringify(data.pollingQuestions));
  }

  if (data.attachmentFile) {
    formData.append('attachment', data.attachmentFile);
  }

  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001'}/api/v1/alerts`, {
    method: 'POST',
    body: formData,
  });

  if (!res.ok) {
    throw new Error(`Failed to create alert: ${res.status} ${res.statusText}`);
  }

  const json = await res.json();
  return json.data;
}

export async function fetchAlertsLog(): Promise<AlertLogItem[]> {
  const res = await apiClient<ApiResponse<AlertLogItem[]>>('/alerts');
  return res.data;
}

export async function updateAlert(alert: AlertLogItem): Promise<AlertLogItem> {
  const res = await apiClient<ApiResponse<AlertLogItem>>(`/alerts/${alert.id}`, {
    method: 'PATCH',
    body: {
      popupTitle: alert.popupTitle,
      status: alert.status,
      priority: alert.priority,
      details: {
        incidentTitle: alert.details.incidentTitle,
        incidentBody: alert.details.incidentBody,
        recommendationBody: alert.details.recommendationBody,
        summaryBody: alert.details.summaryBody,
      },
    },
  });
  return res.data;
}

export async function deleteAlert(id: string): Promise<void> {
  await apiClient(`/alerts/${id}`, { method: 'DELETE' });
}

export async function revokeAlert(id: string): Promise<void> {
  await apiClient(`/alerts/${id}/revoke`, { method: 'POST' });
}
