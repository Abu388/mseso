import { FaqItemRecord, FaqSummaryMetrics } from '@/types/faq';

export const mockFaqItems: FaqItemRecord[] = [
  {
    id: 'faq-101',
    question: 'How do I reset my password?',
    answer: "Click on 'Forgot Password' on the login page and follow the email instruction.",
    category: 'Account',
    createdDate: '10/11/2025',
    updatedDate: '10/11/2025',
    status: 'Published'
  },
  {
    id: 'faq-102',
    question: 'How can I invite a team member?',
    answer: "Go to Organization Settings > Team Members, click 'Invite' and enter their email address.",
    category: 'Account',
    createdDate: '10/10/2025',
    updatedDate: '10/10/2025',
    status: 'Published'
  },
  {
    id: 'faq-103',
    question: 'Where can I find safety reports?',
    answer: 'Navigate to Safety & Compliance > Reports tab to view and export monthly incident logs.',
    category: 'Support',
    createdDate: '10/09/2025',
    updatedDate: '10/09/2025',
    status: 'Unpublished'
  },
  {
    id: 'faq-104',
    question: 'How is billing calculated for active users?',
    answer: 'Billing is calculated based on active seats at the end of each monthly billing cycle.',
    category: 'Billing',
    createdDate: '10/08/2025',
    updatedDate: '10/08/2025',
    status: 'Unpublished'
  },
  {
    id: 'faq-105',
    question: 'What should I do during an active SOS trigger?',
    answer: 'Verify emergency dispatch coordinates and contact local emergency authorities immediately.',
    category: 'Support',
    createdDate: '10/07/2025',
    updatedDate: '10/07/2025',
    status: 'Unpublished'
  },
  {
    id: 'faq-106',
    question: 'How do I export historical location telemetry?',
    answer: 'Use the Staff Tracking export feature to download CSV or GeoJSON location logs.',
    category: 'General',
    createdDate: '10/06/2025',
    updatedDate: '10/06/2025',
    status: 'Unpublished'
  },
  {
    id: 'faq-107',
    question: 'Draft: Custom role permission guidelines',
    answer: 'Detailed documentation for defining granular custom role policies across site zones.',
    category: 'Account',
    createdDate: '10/05/2025',
    updatedDate: '10/05/2025',
    status: 'Draft'
  }
];

export const fetchFaqData = async (): Promise<{
  metrics: FaqSummaryMetrics;
  faqs: FaqItemRecord[];
}> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const unpublishedCount = mockFaqItems.filter((f) => f.status === 'Unpublished').length;
      const publishedCount = mockFaqItems.filter((f) => f.status === 'Published').length;
      const draftCount = mockFaqItems.filter((f) => f.status === 'Draft').length;

      resolve({
        metrics: {
          unpublishedCount,
          publishedCount,
          draftCount
        },
        faqs: mockFaqItems
      });
    }, 300);
  });
};

export const createFaqApi = async (faq: Omit<FaqItemRecord, 'id' | 'createdDate' | 'updatedDate'>): Promise<FaqItemRecord> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const newFaq: FaqItemRecord = {
        id: `faq-${Date.now()}`,
        ...faq,
        createdDate: new Date().toLocaleDateString('en-US'),
        updatedDate: new Date().toLocaleDateString('en-US')
      };
      resolve(newFaq);
    }, 300);
  });
};
