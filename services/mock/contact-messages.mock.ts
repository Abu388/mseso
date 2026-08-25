import { ContactMessage } from '@/types/contact-messages';

export const mockContactMessages: ContactMessage[] = [
  {
    id: 'cm-1',
    code: 'CM-1042',
    senderName: 'Emily Johnson',
    senderEmail: 'emily.johnson@northwind.com',
    company: 'Northwind Logistics',
    phone: '+1 (747) 246-9411',
    subject: 'Request for additional storage',
    message: "Hi, we're close to our storage limit and would like to discuss upgrading our plan before the end of the quarter.",
    timestamp: 'Today, 09:44 AM',
    isNew: true,
    score: 92,
    scoreCategory: 'High Value'
  },
  {
    id: 'cm-2',
    code: 'CM-1041',
    senderName: 'David Newman',
    senderEmail: 'david.newman@arclight.com',
    company: 'Arclight Security',
    phone: '+1 (415) 890-1234',
    subject: 'System login failure',
    message: 'Several members in our team are unable to log into the field tracking dashboard after the latest update.',
    timestamp: 'Today, 08:12 AM',
    isNew: true,
    score: 85,
    scoreCategory: 'High Value'
  },
  {
    id: 'cm-3',
    code: 'CM-1040',
    senderName: 'Brooklyn Simmons',
    senderEmail: 'brooklyn.s@meridian.io',
    company: 'Meridian Operations',
    phone: '+1 (202) 555-0182',
    subject: 'File upload error',
    message: 'The PDF exporter encounters a timeout error when generating reports with more than 50 incidents.',
    timestamp: 'Yesterday, 04:30 PM',
    isNew: false,
    score: 68,
    scoreCategory: 'Medium Intent'
  },
  {
    id: 'cm-4',
    code: 'CM-1039',
    senderName: 'Guy Hawkins',
    senderEmail: 'guy.h@meridianfield.com',
    company: 'Meridian Field Ops',
    phone: '+1 (312) 555-0199',
    subject: 'Unexpected app crash',
    message: 'Mobile application shuts down unexpectedly when switching between GPS tracking and message center.',
    timestamp: 'Yesterday, 11:05 AM',
    isNew: false,
    score: 74,
    scoreCategory: 'Medium Intent'
  },
  {
    id: 'cm-5',
    code: 'CM-1038',
    senderName: 'Courtney Henry',
    senderEmail: 'courtney.h@henrylogistics.com',
    company: 'Henry Logistics',
    phone: '+1 (617) 555-0143',
    subject: 'Billing information incorrect',
    message: 'Our corporate card was billed twice for this billing cycle. Please review and process the reversal.',
    timestamp: 'Oct 14, 03:22 PM',
    isNew: false,
    score: 45,
    scoreCategory: 'Low Priority'
  }
];

export const fetchContactMessages = async (): Promise<ContactMessage[]> => {
  return new Promise((resolve) => {
    setTimeout(() => resolve(mockContactMessages), 250);
  });
};
