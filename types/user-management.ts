export type UserRole = 'Administrator' | 'Manager' | 'Supervisor' | 'Staff';
export type UserStatus = 'Active' | 'Inactive' | 'Pending';

export interface UserAccount {
  id: string;
  name: string;
  avatarUrl: string;
  email: string;
  companyName?: string;
  companyId?: string;
  location: string;
  role: UserRole;
  department: string;
  status: UserStatus;
  lastActive: string;
}

export interface UserManagementStats {
  totalUsers: number;
  activeUsers: number;
  rolesDefined: number;
  pendingInvites: number;
}

export interface RoleDefinition {
  id: string;
  name: UserRole;
  description: string;
  userCount: number;
  permissions: string[];
  color: string;
}

export type AuditAction = 'User Created' | 'User Updated' | 'User Deleted' | 'Role Assigned' | 'Login Attempt' | 'Password Reset' | 'Account Activated' | 'Account Suspended';

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  user: string;
  action: AuditAction;
  target: string;
  details: string;
  ipAddress: string;
}

export type { UserRole as ApprovalUserRole };
