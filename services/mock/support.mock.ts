import { SupportTicket, KnowledgeBaseItem, FaqItem } from '@/types/support';

export const mockSupportTickets: SupportTicket[] = [
  {
    id: 't-1',
    ticketCode: 'SUP-1048',
    title: 'Unable to invite new team members',
    description: 'When clicking "Invite User", an access error appears claiming insufficient workspace permissions.',
    requesterName: 'Olivia Bennett',
    requesterEmail: 'olivia@northstar.io',
    requesterInitials: 'OB',
    category: 'Account & Access',
    priority: 'High',
    status: 'Open',
    assignedTo: 'You',
    dateFormatted: 'Today, 10:24 AM',
    messages: [
      {
        id: 'm-1',
        senderName: 'Olivia Bennett',
        senderRole: 'requester',
        timestamp: 'Today, 10:24 AM',
        content: 'Hi, I encountered an issue where I cannot invite new members. Could you please check my admin permissions?'
      }
    ]
  },
  {
    id: 't-2',
    ticketCode: 'SUP-1047',
    title: 'Safety report export is missing data',
    description: 'CSV export for weekly hazard logs omits fields for verified safety checkpoints.',
    requesterName: 'Liam Carter',
    requesterEmail: 'liam@meridian.co',
    requesterInitials: 'LC',
    category: 'Technical Issue',
    priority: 'High',
    status: 'In progress',
    assignedTo: 'Maya Chen',
    dateFormatted: 'Today, 9:12 AM',
    messages: [
      {
        id: 'm-2',
        senderName: 'Liam Carter',
        senderRole: 'requester',
        timestamp: 'Today, 9:12 AM',
        content: 'Our safety audit report generated this morning is missing column values for safety checkpoint IDs.'
      },
      {
        id: 'm-3',
        senderName: 'Maya Chen',
        senderRole: 'agent',
        timestamp: 'Today, 9:30 AM',
        content: 'Thanks Liam, our data pipeline is re-syncing those indices now.'
      }
    ]
  },
  {
    id: 't-3',
    ticketCode: 'SUP-1046',
    title: 'Question about location permissions',
    description: 'User asking whether mobile app background location monitoring requires explicit OS authorization.',
    requesterName: 'Sophia Nguyen',
    requesterEmail: 'sophia@horizon.com',
    requesterInitials: 'SN',
    category: 'General Inquiry',
    priority: 'Low',
    status: 'Pending',
    assignedTo: 'Jordan Lee',
    dateFormatted: 'Yesterday',
    messages: [
      {
        id: 'm-4',
        senderName: 'Sophia Nguyen',
        senderRole: 'requester',
        timestamp: 'Yesterday, 3:15 PM',
        content: 'Does staff tracking require "Always Allow" location permissions on iOS devices?'
      }
    ]
  },
  {
    id: 't-4',
    ticketCode: 'SUP-1045',
    title: 'Maintenance checklist not syncing',
    description: 'Offline maintenance inspection entries fail to push when reconnecting to Wi-Fi.',
    requesterName: 'Ethan Brooks',
    requesterEmail: 'ethan@acme.org',
    requesterInitials: 'EB',
    category: 'Maintenance',
    priority: 'Medium',
    status: 'Open',
    assignedTo: 'Unassigned',
    dateFormatted: 'Yesterday',
    messages: [
      {
        id: 'm-5',
        senderName: 'Ethan Brooks',
        senderRole: 'requester',
        timestamp: 'Yesterday, 1:40 PM',
        content: 'Inspection logs submitted offline are remaining in queued state.'
      }
    ]
  },
  {
    id: 't-5',
    ticketCode: 'SUP-1044',
    title: 'How do I update my emergency contact details?',
    description: 'User requesting guidance on updating emergency contacts in user profile settings.',
    requesterName: 'Ava Williams',
    requesterEmail: 'ava@harborlabs.io',
    requesterInitials: 'AW',
    category: 'Safety Concern',
    priority: 'Medium',
    status: 'Resolved',
    assignedTo: 'Maya Chen',
    dateFormatted: 'Mar 18, 2025',
    messages: [
      {
        id: 'm-6',
        senderName: 'Ava Williams',
        senderRole: 'requester',
        timestamp: 'Mar 18, 2025',
        content: 'Where can I find the setting to update my primary emergency contact phone number?'
      },
      {
        id: 'm-7',
        senderName: 'Maya Chen',
        senderRole: 'agent',
        timestamp: 'Mar 18, 2025',
        content: 'You can update this under Settings > Profile > Emergency Contacts. I have also verified your profile.'
      }
    ]
  }
];

export const mockKbArticles: KnowledgeBaseItem[] = [
  { id: 'kb-1', title: 'Troubleshooting Common Issues', articlesCount: 12 },
  { id: 'kb-2', title: 'Getting Started Guide', articlesCount: 8 },
  { id: 'kb-3', title: 'Platform Status Updates', articlesCount: 5 }
];

export const mockFaqs: FaqItem[] = [
  { id: 'faq-1', question: 'How do I reset my password?' },
  { id: 'faq-2', question: 'How can I invite a team member?' },
  { id: 'faq-3', question: 'Where can I find safety reports?' }
];

export const fetchSupportData = async () => {
  return new Promise<{
    tickets: SupportTicket[];
    kb: KnowledgeBaseItem[];
    faqs: FaqItem[];
  }>((resolve) => {
    setTimeout(() => {
      resolve({
        tickets: mockSupportTickets,
        kb: mockKbArticles,
        faqs: mockFaqs
      });
    }, 300);
  });
};
