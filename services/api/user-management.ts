import { apiClient, ApiError } from '@/lib/api';
import type {
  UserAccount,
  UserManagementStats,
  RoleDefinition,
  AuditLogEntry,
} from '@/types/user-management';
import type {
  PendingUserApproval,
  ApprovalMetrics,
} from '@/types/user-approval';
import {
  fetchUserManagementData,
  fetchRoleDefinitions,
  fetchAuditLog,
  addUser,
  inviteUser,
  editUser,
  deleteUser,
} from '@/services/mock/user-management.mock';
import {
  fetchApprovalData,
  approveRequest,
  rejectRequest,
  bulkApproveRequests,
} from '@/services/mock/user-approval.mock';
import { sendActivationEmailApi } from '@/services/api/auth';

function useMock(): boolean {
  return process.env.NEXT_PUBLIC_USE_MOCK === 'true';
}

function unwrapData<T>(res: unknown): T | undefined {
  if (Array.isArray(res)) return res as unknown as T;
  const body = res as { data?: T };
  return body?.data;
}

function toApiError(error: unknown, message: string): ApiError {
  return error instanceof ApiError ? error : new ApiError(message, 0, error);
}

// ----------------------------------------------------------------------
// Users & Stats
// ----------------------------------------------------------------------

export async function fetchUserManagementApi(): Promise<{
  stats: UserManagementStats;
  users: UserAccount[];
}> {
  if (useMock()) {
    return fetchUserManagementData();
  }

  try {
    const res = await apiClient<{
      data: {
        stats?: UserManagementStats;
        users?: UserAccount[];
        [key: string]: any;
      };
    }>('/users');

    if (res.data?.stats && res.data?.users) {
      return { stats: res.data.stats, users: res.data.users };
    }

    if (Array.isArray(res.data)) {
      return {
        stats: {
          totalUsers: res.data.length,
          activeUsers: res.data.filter((u: any) => u.status === 'Active' || u.isActive).length,
          rolesDefined: 4,
          pendingInvites: res.data.filter((u: any) => u.status === 'Pending').length,
        },
        users: res.data as UserAccount[],
      };
    }

    throw new ApiError('Unexpected response shape from GET /users', 0, res);
  } catch (error) {
    console.error('[UserManagement API] Error fetching users:', error);
    throw toApiError(error, 'Failed to fetch users');
  }
}

export async function addUserApi(
  user: Omit<UserAccount, 'id' | 'lastActive'>
): Promise<UserAccount & { activationSent?: boolean; activationToken?: string }> {
  if (useMock()) {
    const createdUser = await addUser(user);
    const activation = await sendActivationEmailApi(user.email);
    return {
      ...createdUser,
      activationSent: activation.success,
      activationToken: activation.activationToken,
    };
  }

  try {
    const res = await apiClient<{ data: UserAccount }>('/users', {
      method: 'POST',
      body: user,
    });

    // The backend generates the verification token + initial password and sends
    // the activation email itself as part of POST /users.
    return {
      ...(res.data ?? ({} as UserAccount)),
      activationSent: true,
    };
  } catch (error) {
    console.error('[UserManagement API] Error adding user:', error);
    throw toApiError(error, 'Failed to add user');
  }
}

export async function inviteUserApi(invitee: {
  email: string;
  role: string;
  department: string;
}): Promise<{ success: boolean; activationToken?: string }> {
  if (useMock()) {
    const res = await inviteUser(invitee);
    const activation = await sendActivationEmailApi(invitee.email);
    return { success: res.success, activationToken: activation.activationToken };
  }

  try {
    await apiClient<{ data: { success?: boolean } }>('/users/invite', {
      method: 'POST',
      body: {
        emails: [invitee.email],
        role: invitee.role,
        department: invitee.department,
      },
    });
    if (useMock()) {
      const activation = await sendActivationEmailApi(invitee.email);
      return { success: true, activationToken: activation.activationToken };
    }
    return { success: true };
  } catch (error) {
    console.error('[UserManagement API] Error inviting user:', error);
    throw toApiError(error, 'Failed to invite user');
  }
}

export async function editUserApi(user: UserAccount): Promise<UserAccount> {
  if (useMock()) {
    return editUser(user);
  }

  try {
    const res = await apiClient<{ data: UserAccount }>(`/users/${user.id}`, {
      method: 'PATCH',
      body: user,
    });
    return res.data;
  } catch (error) {
    console.error('[UserManagement API] Error updating user:', error);
    throw toApiError(error, 'Failed to update user');
  }
}

export async function deleteUserApi(id: string): Promise<{ success: boolean }> {
  if (useMock()) {
    return deleteUser(id);
  }

  try {
    await apiClient(`/users/${id}`, { method: 'DELETE' });
    return { success: true };
  } catch (error) {
    console.error('[UserManagement API] Error deleting user:', error);
    throw toApiError(error, 'Failed to delete user');
  }
}

// ----------------------------------------------------------------------
// Role Definitions
// ----------------------------------------------------------------------

export async function fetchRoleDefinitionsApi(): Promise<RoleDefinition[]> {
  if (useMock()) {
    return fetchRoleDefinitions();
  }

  try {
    const res = await apiClient<{ data: RoleDefinition[] } | RoleDefinition[]>('/roles');
    // Backend wraps lists in { data: [...] }; accept both wrapped and bare arrays.
    const roles = unwrapData<RoleDefinition[]>(res);
    if (Array.isArray(roles)) {
      return roles;
    }
    throw new ApiError('Unexpected response shape from GET /roles', 0, res);
  } catch (error) {
    console.error('[UserManagement API] Error fetching roles:', error);
    throw toApiError(error, 'Failed to fetch role definitions');
  }
}

// ----------------------------------------------------------------------
// Audit Logs
// ----------------------------------------------------------------------

export async function fetchAuditLogApi(): Promise<AuditLogEntry[]> {
  if (useMock()) {
    return fetchAuditLog();
  }

  try {
    const res = await apiClient<{ data: AuditLogEntry[] } | AuditLogEntry[]>('/audit-log');
    // Backend wraps lists in { data: [...] }; accept both wrapped and bare arrays.
    const entries = unwrapData<AuditLogEntry[]>(res);
    if (Array.isArray(entries)) {
      return entries;
    }
    throw new ApiError('Unexpected response shape from GET /audit-log', 0, res);
  } catch (error) {
    console.error('[UserManagement API] Error fetching audit log:', error);
    throw toApiError(error, 'Failed to fetch audit log');
  }
}

// ----------------------------------------------------------------------
// User Registration Approvals
// ----------------------------------------------------------------------

export async function fetchUserApprovalsApi(): Promise<{
  metrics: ApprovalMetrics;
  requests: PendingUserApproval[];
}> {
  if (useMock()) {
    return fetchApprovalData();
  }

  try {
    const res = await apiClient<{
      data: {
        metrics?: ApprovalMetrics;
        requests?: PendingUserApproval[];
        [key: string]: any;
      };
    }>('/user-approvals');

    if (res.data?.metrics && res.data?.requests) {
      return { metrics: res.data.metrics, requests: res.data.requests };
    }

    throw new ApiError('Unexpected response shape from GET /user-approvals', 0, res);
  } catch (error) {
    console.error('[UserManagement API] Error fetching user approvals:', error);
    throw toApiError(error, 'Failed to fetch user approvals');
  }
}

export async function approveUserRequestApi(
  userId: string,
  action: 'approve' | 'reject'
): Promise<PendingUserApproval> {
  if (useMock()) {
    const result = action === 'approve' ? await approveRequest(userId) : await rejectRequest(userId);
    if (action === 'approve') {
      await sendActivationEmailApi(result.email);
    }
    return result;
  }

  try {
    const res = await apiClient<{ data: PendingUserApproval }>(`/user-approvals/${userId}`, {
      method: 'PATCH',
      body: { status: action === 'approve' ? 'Approved' : 'Rejected' },
    });
    // NOTE: the backend has no activation-email endpoint (/auth/activation/send is 404)
    // and its approval response carries no email; activation emails stay mock-only.
    if (!res.data) {
      throw new ApiError('Approval returned no data', 0, res);
    }
    return res.data;
  } catch (error) {
    console.error('[UserManagement API] Error processing user approval:', error);
    throw toApiError(error, 'Failed to process user approval');
  }
}

export async function bulkApproveUsersApi(
  userIds: string[]
): Promise<PendingUserApproval[]> {
  if (useMock()) {
    return bulkApproveRequests(userIds);
  }

  try {
    const res = await apiClient<{
      data?: { updated?: number; requests?: Array<{ id: string; status: string }> };
    } | Array<{ id: string; status: string }>>('/user-approvals/bulk', {
      method: 'POST',
      body: { userIds },
    });

    // Documented shape: { data: { updated, requests: [{ id, status }] } }
    const body = res as { data?: { requests?: Array<{ id: string; status: string }> } };
    const rows = body?.data?.requests;
    if (Array.isArray(rows)) {
      return rows as unknown as PendingUserApproval[];
    }
    // Tolerate a bare array of approvals.
    const bare = unwrapData<Array<Record<string, unknown>>>(res);
    if (Array.isArray(bare)) {
      return bare as unknown as PendingUserApproval[];
    }
    throw new ApiError('Unexpected response shape from POST /user-approvals/bulk', 0, res);
  } catch (error) {
    console.error('[UserManagement API] Error bulk approving users:', error);
    throw toApiError(error, 'Failed to bulk approve users');
  }
}
