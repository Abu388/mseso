import {
  UserAccount,
  UserManagementStats,
  RoleDefinition,
  AuditLogEntry,
} from '@/types/user-management';

export const mockUserStats: UserManagementStats = {
  totalUsers: 2345,
  activeUsers: 1890,
  rolesDefined: 12,
  pendingInvites: 45,
};

export const mockUsersList: UserAccount[] = [
  {
    id: 'usr-1',
    name: 'John Doe',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
    email: 'john.doe@example.com',
    companyName: 'Apex Safety Solutions',
    companyId: 'CMP-8012',
    location: 'Bahir Dar',
    role: 'Administrator',
    department: 'IT',
    status: 'Active',
    lastActive: '2 hours ago',
  },
  {
    id: 'usr-2',
    name: 'Jane Smith',
    avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
    email: 'jane.smith@example.com',
    companyName: 'Apex Safety Solutions',
    companyId: 'CMP-8012',
    location: 'Addis Ababa',
    role: 'Manager',
    department: 'HR',
    status: 'Active',
    lastActive: '1 day ago',
  },
  {
    id: 'usr-3',
    name: 'Peter Jones',
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
    email: 'peter.jones@example.com',
    companyName: 'Horizon Logistics Ltd',
    companyId: 'CMP-4091',
    location: 'Adama',
    role: 'Staff',
    department: 'Operations',
    status: 'Inactive',
    lastActive: '3 weeks ago',
  },
  {
    id: 'usr-4',
    name: 'Maria Garcia',
    avatarUrl: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150',
    email: 'maria.garcia@example.com',
    companyName: 'Horizon Logistics Ltd',
    companyId: 'CMP-4091',
    location: 'Gondar',
    role: 'Supervisor',
    department: 'Logistics',
    status: 'Active',
    lastActive: '5 hours ago',
  },
  {
    id: 'usr-5',
    name: 'Ahmed Khan',
    avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150',
    email: 'ahmed.khan@example.com',
    companyName: 'SecureTech Enterprises',
    companyId: 'CMP-9930',
    location: 'Jima',
    role: 'Staff',
    department: 'Security',
    status: 'Pending',
    lastActive: 'Never',
  },
];

export const mockRoleDefinitions: RoleDefinition[] = [
  {
    id: 'role-1',
    name: 'Administrator',
    description: 'Full system access with user management, configuration, and audit capabilities.',
    userCount: 3,
    permissions: ['Create Users', 'Edit Users', 'Delete Users', 'Manage Roles', 'View Audit Log', 'System Settings', 'Export Data'],
    color: 'bg-blue-100 text-blue-700',
  },
  {
    id: 'role-2',
    name: 'Manager',
    description: 'Department-level management with team oversight and reporting access.',
    userCount: 8,
    permissions: ['Create Users', 'Edit Users', 'View Audit Log', 'Export Data', 'Manage Department'],
    color: 'bg-sky-100 text-sky-700',
  },
  {
    id: 'role-3',
    name: 'Supervisor',
    description: 'Operational supervision with limited user management and incident handling.',
    userCount: 15,
    permissions: ['Edit Users', 'View Audit Log', 'Handle Incidents', 'View Reports'],
    color: 'bg-indigo-100 text-indigo-700',
  },
  {
    id: 'role-4',
    name: 'Staff',
    description: 'Basic access for day-to-day operations with read-only data visibility.',
    userCount: 42,
    permissions: ['View Data', 'Submit Reports', 'View own Profile'],
    color: 'bg-slate-100 text-slate-600',
  },
];

export const mockAuditLog: AuditLogEntry[] = [
  {
    id: 'aud-1',
    timestamp: 'Oct 30, 2025 14:23',
    user: 'John Doe',
    action: 'User Created',
    target: 'Ahmed Khan',
    details: 'New staff account created for Security department',
    ipAddress: '192.168.1.45',
  },
  {
    id: 'aud-2',
    timestamp: 'Oct 30, 2025 13:15',
    user: 'Jane Smith',
    action: 'Role Assigned',
    target: 'Peter Jones',
    details: 'Role changed from Staff to Supervisor',
    ipAddress: '192.168.1.102',
  },
  {
    id: 'aud-3',
    timestamp: 'Oct 30, 2025 11:42',
    user: 'System',
    action: 'Login Attempt',
    target: 'maria.garcia@example.com',
    details: 'Failed login attempt - invalid password (3rd attempt)',
    ipAddress: '10.0.0.78',
  },
  {
    id: 'aud-4',
    timestamp: 'Oct 29, 2025 16:08',
    user: 'John Doe',
    action: 'Account Activated',
    target: 'Maria Garcia',
    details: 'Account activated and onboarding credentials dispatched',
    ipAddress: '192.168.1.45',
  },
  {
    id: 'aud-5',
    timestamp: 'Oct 29, 2025 10:30',
    user: 'Jane Smith',
    action: 'User Updated',
    target: 'Peter Jones',
    details: 'Department changed from Operations to Logistics',
    ipAddress: '192.168.1.102',
  },
  {
    id: 'aud-6',
    timestamp: 'Oct 28, 2025 09:15',
    user: 'System',
    action: 'Password Reset',
    target: 'ahmed.khan@example.com',
    details: 'Password reset requested via email verification',
    ipAddress: '10.0.0.23',
  },
  {
    id: 'aud-7',
    timestamp: 'Oct 28, 2025 08:00',
    user: 'John Doe',
    action: 'User Deleted',
    target: 'Former Employee',
    details: 'Account permanently removed per offboarding policy',
    ipAddress: '192.168.1.45',
  },
  {
    id: 'aud-8',
    timestamp: 'Oct 27, 2025 15:45',
    user: 'System',
    action: 'Account Suspended',
    target: 'peter.jones@example.com',
    details: 'Account suspended due to inactivity (90 days)',
    ipAddress: '10.0.0.15',
  },
];

let localUsers = [...mockUsersList];

export const fetchUserManagementData = async (): Promise<{
  stats: UserManagementStats;
  users: UserAccount[];
}> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({ stats: mockUserStats, users: localUsers });
    }, 300);
  });
};

export const fetchRoleDefinitions = async (): Promise<RoleDefinition[]> => {
  return new Promise((resolve) => {
    setTimeout(() => resolve(mockRoleDefinitions), 250);
  });
};

export const fetchAuditLog = async (): Promise<AuditLogEntry[]> => {
  return new Promise((resolve) => {
    setTimeout(() => resolve(mockAuditLog), 250);
  });
};

export const addUser = async (
  _user: Omit<UserAccount, 'id' | 'lastActive'>,
): Promise<UserAccount> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const newUser: UserAccount = {
        ..._user,
        id: `usr-${Date.now()}`,
        lastActive: 'Never',
      };
      localUsers = [...localUsers, newUser];
      resolve(newUser);
    }, 400);
  });
};

export const inviteUser = async (
  _invitee: { email: string; role: string; department: string },
): Promise<{ success: boolean }> => {
  return new Promise((resolve) => {
    setTimeout(() => resolve({ success: true }), 400);
  });
};

export const editUser = async (
  updated: UserAccount,
): Promise<UserAccount> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      localUsers = localUsers.map((u) =>
        u.id === updated.id ? updated : u,
      );
      resolve(updated);
    }, 400);
  });
};

export const deleteUser = async (
  _id: string,
): Promise<{ success: boolean }> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      localUsers = localUsers.filter((u) => u.id !== _id);
      resolve({ success: true });
    }, 400);
  });
};
