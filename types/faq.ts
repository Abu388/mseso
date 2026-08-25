export type FaqStatus = 'Published' | 'Unpublished' | 'Draft';
export type FaqCategory = 'Account' | 'Billing' | 'Support' | 'General';

export interface FaqItemRecord {
  id: string;
  question: string;
  answer: string;
  category: FaqCategory;
  createdDate: string;
  updatedDate: string;
  status: FaqStatus;
}

export interface FaqSummaryMetrics {
  unpublishedCount: number;
  publishedCount: number;
  draftCount: number;
}
