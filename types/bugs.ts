export type BugSeverity = 'Low' | 'Medium' | 'High' | 'Critical';
export type BugStatus = 'Open' | 'In Progress' | 'Under Review' | 'Resolved';

export interface BugAttachment {
  id: string;
  fileName: string;
  fileSize: string;
  fileType: string;
  url?: string;
}

export interface BugInternalNote {
  id: string;
  authorName: string;
  createdAt: string;
  text: string;
}

export interface ReportedBugItem {
  id: string;
  bugCode: string;
  title: string;
  description?: string;
  reporterName?: string;
  reporterEmail?: string;
  severity: BugSeverity;
  status: BugStatus;
  submittedDate: string;
  assignedTo: string;
  attachments?: BugAttachment[];
  internalNotes?: BugInternalNote[];
}
