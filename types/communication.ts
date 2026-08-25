export type CommunicationTab =
  | 'create-messages'
  | 'group-chats'
  | 'broadcast-history'
  | 'scheduled-drafts';

export type MessageType = 'Mass Message' | 'Targeted Message';
export type PriorityLevel = 'Normal' | 'High' | 'Critical';
export type DeliveryChannel = 'SMS' | 'Email' | 'Push' | 'Voice';

export interface RecipientBadge {
  id: string;
  name: string;
  initials?: string;
  type: 'team' | 'individual';
}

export interface CreateMessageFormValues {
  messageType: MessageType;
  location?: string;
  department?: string;
  title: string;
  priority: PriorityLevel;
  content: string;
  deliveryChannels: DeliveryChannel[];
  recipients: RecipientBadge[];
}

export interface MessageTemplate {
  id: string;
  label: string;
  description: string;
  title: string;
  content: string;
  priority: PriorityLevel;
  deliveryChannels: DeliveryChannel[];
  messageType: MessageType;
}

export interface GroupChatItem {
  id: string;
  groupCategory: string;
  title: string;
  lastMessageSnippet: string;
  avatarInitials: string;
  timestamp: string;
  unreadCount?: number;
}

export interface ChatMessage {
  id: string;
  chatId: string;
  senderName: string;
  senderAvatar: string;
  senderRole?: string;
  content: string;
  timestamp: string;
  isMe: boolean;
  attachments?: { name: string; size: string; type: string }[];
}

export interface BroadcastRecipientDetail {
  id: string;
  name: string;
  department: string;
  channel: DeliveryChannel;
  status: 'Delivered' | 'Read' | 'Failed' | 'Pending';
  deliveredAt?: string;
}

export interface BroadcastRecord {
  id: string;
  title: string;
  messageType: MessageType;
  priority: PriorityLevel;
  deliveryChannels: DeliveryChannel[];
  sentAt: string;
  sentBy: string;
  recipientCount: number;
  deliveredCount: number;
  readCount: number;
  status: 'Completed' | 'In Progress' | 'Failed';
  content: string;
  recipientsDetail?: BroadcastRecipientDetail[];
}

export interface ScheduledDraftRecord {
  id: string;
  title: string;
  priority: PriorityLevel;
  scheduledFor?: string;
  isDraft: boolean;
  updatedAt: string;
  content: string;
  deliveryChannels: DeliveryChannel[];
  recipientCount: number;
  messageType?: MessageType;
  recipients?: RecipientBadge[];
}

export interface CreateMessageResponse {
  success: boolean;
  messageId: string;
  timestamp: string;
}

