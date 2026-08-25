import { ReportedBugItem, BugAttachment, BugInternalNote } from '@/types/bugs';

export const mockReportedBugs: ReportedBugItem[] = [
  {
    id: 'bug-1',
    bugCode: 'BUG-4091',
    title: 'Safety report export is missing data',
    description: 'When generating monthly PDF or CSV safety reports for Region West, line items from site checkpoint #4 are omitted.',
    reporterName: 'Liam Carter',
    reporterEmail: 'liam@meridian.co',
    severity: 'High',
    status: 'In Progress',
    submittedDate: 'Today, 9:12 AM',
    assignedTo: 'Maya Chen',
    attachments: [
      { id: 'att-1', fileName: 'export_error_log.txt', fileSize: '14 KB', fileType: 'text/plain' },
      { id: 'att-2', fileName: 'missing_checkpoint_screenshot.png', fileSize: '1.2 MB', fileType: 'image/png' }
    ],
    internalNotes: [
      { id: 'note-1', authorName: 'Maya Chen', createdAt: 'Today, 10:00 AM', text: 'Investigating SQL query aggregation issue in safety_report_views.' },
      { id: 'note-2', authorName: 'Jordan Lee', createdAt: 'Today, 11:15 AM', text: 'Reproduced in staging env. Patch drafted for backend service.' }
    ]
  },
  {
    id: 'bug-2',
    bugCode: 'BUG-4092',
    title: 'Maintenance checklist not syncing',
    description: 'Field workers reporting offline checklist completion items fail to sync upon re-establishing network connection.',
    reporterName: 'Ethan Brooks',
    reporterEmail: 'ethan@acme.org',
    severity: 'Medium',
    status: 'Open',
    submittedDate: 'Yesterday',
    assignedTo: 'Unassigned',
    attachments: [
      { id: 'att-3', fileName: 'sync_retry_dump.json', fileSize: '48 KB', fileType: 'application/json' }
    ],
    internalNotes: [
      { id: 'note-3', authorName: 'Alex Vance', createdAt: 'Yesterday, 4:30 PM', text: 'Queued for mobile team triage.' }
    ]
  },
  {
    id: 'bug-3',
    bugCode: 'BUG-4093',
    title: 'Mobile app closes after sign in',
    description: 'App crashes immediately on authentication redirect for users with custom multi-org permissions.',
    reporterName: 'Olivia Bennett',
    reporterEmail: 'olivia@northstar.io',
    severity: 'Critical',
    status: 'Open',
    submittedDate: 'Mar 17, 2025',
    assignedTo: 'Jordan Lee',
    attachments: [
      { id: 'att-4', fileName: 'crash_traceback.log', fileSize: '230 KB', fileType: 'text/plain' }
    ],
    internalNotes: []
  },
  {
    id: 'bug-4',
    bugCode: 'BUG-4094',
    title: 'Incorrect timestamp format in audit logs',
    description: 'UTC timestamps display without timezone offsets in user role modification activity audit records.',
    reporterName: 'Sophia Nguyen',
    reporterEmail: 'sophia@horizon.com',
    severity: 'Low',
    status: 'Resolved',
    submittedDate: 'Mar 15, 2025',
    assignedTo: 'Maya Chen',
    attachments: [],
    internalNotes: [
      { id: 'note-4', authorName: 'Maya Chen', createdAt: 'Mar 16, 2025', text: 'Fixed ISO string formatting helper in audit logger.' }
    ]
  }
];

export const fetchReportedBugs = async (): Promise<ReportedBugItem[]> => {
  return new Promise((resolve) => {
    setTimeout(() => resolve(mockReportedBugs), 300);
  });
};

export const createBugApi = async (
  title: string,
  severity?: ReportedBugItem['severity'],
  description?: string
): Promise<ReportedBugItem> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const newBug: ReportedBugItem = {
        id: `bug-${Date.now()}`,
        bugCode: `BUG-${Math.floor(1000 + Math.random() * 9000)}`,
        title,
        description: description || 'User-submitted bug report.',
        reporterName: 'Support Team',
        reporterEmail: 'support@platform.io',
        severity: severity || 'Medium',
        status: 'Open',
        submittedDate: 'Just now',
        assignedTo: 'Unassigned',
        attachments: [],
        internalNotes: []
      };
      resolve(newBug);
    }, 300);
  });
};
