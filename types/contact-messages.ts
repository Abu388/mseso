export type ContactScoreCategory = 'High Value' | 'Medium Intent' | 'Low Priority';

export interface ContactMessage {
  id: string;
  code: string;
  senderName: string;
  senderEmail: string;
  company: string;
  phone: string;
  subject: string;
  message: string;
  timestamp: string;
  isNew: boolean;
  score?: number; // 0 - 100 lead/priority score
  scoreCategory?: ContactScoreCategory;
}
