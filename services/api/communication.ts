import { apiClient, ApiError } from '@/lib/api';
import type { ApiResponse } from '@/types/staff-tracking-api';
import type {
  BroadcastRecord,
  ChatMessage,
  CreateMessageFormValues,
  CreateMessageResponse,
  GroupChatItem,
  ScheduledDraftRecord,
} from '@/types/communication';
import {
  fetchMockBroadcastHistory,
  fetchMockChatMessages,
  fetchMockGroupChats,
  fetchMockScheduledDrafts,
  saveMockDraft,
  sendMockChatMessage,
  submitCreateMessage,
} from '../mock/communication.mock';

function isMockMode(): boolean {
  return process.env.NEXT_PUBLIC_USE_MOCK === 'true';
}

function toApiError(error: unknown, message: string): ApiError {
  return error instanceof ApiError ? error : new ApiError(message, 0, error);
}

export async function fetchGroupChats(): Promise<GroupChatItem[]> {
  if (isMockMode()) {
    return fetchMockGroupChats();
  }
  try {
    const res = await apiClient<ApiResponse<GroupChatItem[]>>('/group-chats');
    return res.data ?? [];
  } catch (error) {
    console.error('[Communication API] Error fetching group chats:', error);
    throw toApiError(error, 'Failed to fetch group chats');
  }
}

export async function fetchChatMessages(chatId: string): Promise<ChatMessage[]> {
  if (isMockMode()) {
    return fetchMockChatMessages(chatId);
  }
  try {
    const res = await apiClient<ApiResponse<ChatMessage[]>>(`/group-chats/${chatId}/messages`);
    return res.data ?? [];
  } catch (error) {
    console.error('[Communication API] Error fetching chat messages:', error);
    throw toApiError(error, 'Failed to fetch chat messages');
  }
}

export async function sendChatMessage(chatId: string, content: string): Promise<ChatMessage> {
  if (isMockMode()) {
    return sendMockChatMessage(chatId, content);
  }
  try {
    const res = await apiClient<ApiResponse<ChatMessage>>(`/group-chats/${chatId}/messages`, {
      method: 'POST',
      body: { content },
    });
    if (!res.data) {
      throw new ApiError('Send message returned no data', 0, res);
    }
    return res.data;
  } catch (error) {
    console.error('[Communication API] Error sending chat message:', error);
    throw toApiError(error, 'Failed to send message');
  }
}

export async function fetchBroadcastHistory(): Promise<BroadcastRecord[]> {
  if (isMockMode()) {
    return fetchMockBroadcastHistory();
  }
  try {
    const res = await apiClient<ApiResponse<BroadcastRecord[]>>('/communications/broadcasts');
    return res.data ?? [];
  } catch (error) {
    console.error('[Communication API] Error fetching broadcast history:', error);
    throw toApiError(error, 'Failed to fetch broadcast history');
  }
}

export async function fetchScheduledDrafts(): Promise<ScheduledDraftRecord[]> {
  if (isMockMode()) {
    return fetchMockScheduledDrafts();
  }
  try {
    const res = await apiClient<ApiResponse<ScheduledDraftRecord[]>>('/communications/scheduled-drafts');
    return res.data ?? [];
  } catch (error) {
    console.error('[Communication API] Error fetching scheduled drafts:', error);
    throw toApiError(error, 'Failed to fetch scheduled drafts');
  }
}

export async function saveDraft(
  data: CreateMessageFormValues & { isDraft?: boolean; scheduledFor?: string }
): Promise<ScheduledDraftRecord> {
  if (isMockMode()) {
    return saveMockDraft(data);
  }
  try {
    const res = await apiClient<ApiResponse<ScheduledDraftRecord>>('/communications/scheduled-drafts', {
      method: 'POST',
      body: data,
    });
    if (!res.data) {
      throw new ApiError('Save draft returned no data', 0, res);
    }
    return res.data;
  } catch (error) {
    console.error('[Communication API] Error saving draft:', error);
    throw toApiError(error, 'Failed to save draft');
  }
}

export async function sendMessage(data: CreateMessageFormValues): Promise<CreateMessageResponse> {
  if (isMockMode()) {
    return submitCreateMessage(data);
  }
  try {
    const res = await apiClient<ApiResponse<CreateMessageResponse>>('/communications/messages', {
      method: 'POST',
      body: data,
    });
    if (!res.data) {
      throw new ApiError('Send message returned no data', 0, res);
    }
    return res.data;
  } catch (error) {
    console.error('[Communication API] Error sending message:', error);
    throw toApiError(error, 'Failed to send message');
  }
}

export async function deleteScheduledDraft(id: string): Promise<{ success: boolean }> {
  if (isMockMode()) {
    return { success: true };
  }
  try {
    await apiClient(`/communications/scheduled-drafts/${id}`, { method: 'DELETE' });
    return { success: true };
  } catch (error) {
    // NOTE: the backend does not implement this route yet; surface the failure
    // instead of pretending the draft was removed.
    console.error('[Communication API] Error deleting scheduled draft:', error);
    throw toApiError(error, 'Draft deletion is not supported by the backend yet');
  }
}
