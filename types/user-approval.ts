export type DeviceType = 'Android' | 'iOS';
export type ApprovalStatus = 'Pending' | 'Approved' | 'Rejected';

export interface PendingUserApproval {
  id: string;
  fullName: string;
  email: string;
  department: string;
  deviceType: DeviceType;
  registrationDate: string;
  primaryLocation?: string;
  status: ApprovalStatus;
  isCompanyEmail: boolean;
}

export interface ApprovalMetrics {
  pendingCount: number;
  approvedCount: number;
  rejectedCount: number;
  companyEmailsCount: number;
  otherEmailsCount: number;
}
