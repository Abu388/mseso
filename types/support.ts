export type SupportStatus = 'Open' | 'In progress' | 'Pending' | 'Resolved';
export type SupportPriority = 'High' | 'Medium' | 'Low';
export type SupportCategory =
  | 'Account & Access'
  | 'Technical Issue'
  | 'General Inquiry'
  | 'Maintenance'
  | 'Safety Concern';

export interface TicketMessage {
  id: string;
  senderName: string;
  senderRole: 'requester' | 'agent';
  timestamp: string;
  content: string;
}

export interface SupportTicket {
  id: string;
  ticketCode: string;
  title: string;
  description?: string;
  requesterName: string;
  requesterEmail: string;
  requesterInitials: string;
  category: SupportCategory;
  priority: SupportPriority;
  status: SupportStatus;
  assignedTo: string;
  dateFormatted: string;
  messages?: TicketMessage[];
}

export interface KnowledgeBaseItem {
  id: string;
  title: string;
  articlesCount: number;
}

export interface FaqItem {
  id: string;
  question: string;
}

export interface SupportActivityLog {
  id: string;
  event: string;
  time: string;
  user: string;
}

