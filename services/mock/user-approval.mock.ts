import { PendingUserApproval, ApprovalMetrics, ApprovalStatus } from '@/types/user-approval';

export const mockApprovalMetrics: ApprovalMetrics = {
  pendingCount: 4,
  approvedCount: 2,
  rejectedCount: 1,
  companyEmailsCount: 1,
  otherEmailsCount: 1,
};

export const mockPendingUsers: PendingUserApproval[] = [
  {
    id: 'app-1',
    fullName: 'Aisha Karim',
    email: 'aisha.k@company.com',
    department: 'Operations',
    deviceType: 'Android',
    registrationDate: '10/11/2025',
    primaryLocation: 'Bahir Dar',
    status: 'Pending',
    isCompanyEmail: true,
  },
  {
    id: 'app-2',
    fullName: 'Jane Smith',
    email: 'jane.smith@company.com',
    department: 'HR',
    deviceType: 'iOS',
    registrationDate: '10/10/2025',
    primaryLocation: 'Dire Dawa',
    status: 'Pending',
    isCompanyEmail: true,
  },
  {
    id: 'app-3',
    fullName: 'Ahmed Khan',
    email: 'ahmed.khan@company.com',
    department: 'Security',
    deviceType: 'iOS',
    registrationDate: '10/11/2025',
    status: 'Pending',
    isCompanyEmail: true,
  },
  {
    id: 'app-4',
    fullName: 'Sara Park',
    email: 'sara.park@company.com',
    department: 'Customer Success',
    deviceType: 'Android',
    registrationDate: '10/8/2025',
    primaryLocation: 'Addis Ababa',
    status: 'Pending',
    isCompanyEmail: false,
  },
];

let localRequests = [...mockPendingUsers];
let localMetrics = { ...mockApprovalMetrics };

function recalcMetrics(): ApprovalMetrics {
  const pending = localRequests.filter((r) => r.status === 'Pending').length;
  const approved = localRequests.filter((r) => r.status === 'Approved').length;
  const rejected = localRequests.filter((r) => r.status === 'Rejected').length;
  const company = localRequests.filter((r) => r.isCompanyEmail).length;
  const other = localRequests.filter((r) => !r.isCompanyEmail).length;
  return {
    pendingCount: pending,
    approvedCount: approved,
    rejectedCount: rejected,
    companyEmailsCount: company,
    otherEmailsCount: other,
  };
}

export const fetchApprovalData = async (): Promise<{
  metrics: ApprovalMetrics;
  requests: PendingUserApproval[];
}> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      localMetrics = recalcMetrics();
      resolve({ metrics: { ...localMetrics }, requests: [...localRequests] });
    }, 300);
  });
};

export const approveRequest = async (
  userId: string,
): Promise<PendingUserApproval> => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const idx = localRequests.findIndex((r) => r.id === userId);
      if (idx === -1) return reject(new Error('User not found'));
      localRequests[idx] = { ...localRequests[idx], status: 'Approved' };
      localMetrics = recalcMetrics();
      resolve(localRequests[idx]);
    }, 400);
  });
};

export const rejectRequest = async (
  userId: string,
): Promise<PendingUserApproval> => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const idx = localRequests.findIndex((r) => r.id === userId);
      if (idx === -1) return reject(new Error('User not found'));
      localRequests[idx] = { ...localRequests[idx], status: 'Rejected' };
      localMetrics = recalcMetrics();
      resolve(localRequests[idx]);
    }, 400);
  });
};

export const bulkApproveRequests = async (
  userIds: string[],
): Promise<PendingUserApproval[]> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      localRequests = localRequests.map((r) =>
        userIds.includes(r.id) && r.status === 'Pending'
          ? { ...r, status: 'Approved' as ApprovalStatus }
          : r,
      );
      localMetrics = recalcMetrics();
      resolve([...localRequests]);
    }, 500);
  });
};
