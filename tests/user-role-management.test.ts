// Force mock mode so this suite validates business logic deterministically
// without requiring a live backend.
process.env.NEXT_PUBLIC_USE_MOCK = 'true';

import { describe, it } from 'node:test';
import assert from 'node:assert';
import {
  fetchUserManagementApi,
  addUserApi,
  inviteUserApi,
  editUserApi,
  deleteUserApi,
  fetchRoleDefinitionsApi,
  fetchAuditLogApi,
  fetchUserApprovalsApi,
  approveUserRequestApi,
  bulkApproveUsersApi,
} from '../services/api/user-management';
import { sendActivationEmailApi, activateAccountApi } from '../services/api/auth';
import type { UserAccount } from '../types/user-management';

// ----------------------------------------------------
// TEST SUITE: User & Role Management Module Integration
// ----------------------------------------------------

describe('User & Role Management Module - Automated Test Suite', () => {
  
  // ----------------------------------------------------
  // TEST SUITE 1: User Data Retrieval & Metrics
  // ----------------------------------------------------
  describe('1. User & Role Data Fetching APIs', () => {
    it('TC-URM-01: Should fetch user management list and calculate statistics correctly', async () => {
      const data = await fetchUserManagementApi();
      
      assert.ok(data);
      assert.ok(data.stats);
      assert.ok(Array.isArray(data.users));
      assert.ok(typeof data.stats.totalUsers === 'number');
      assert.ok(typeof data.stats.activeUsers === 'number');
      assert.ok(data.users.length > 0, 'User list should contain default seeded/mock users');
      
      const firstUser = data.users[0];
      assert.ok(firstUser.id);
      assert.ok(firstUser.name);
      assert.ok(firstUser.email);
      assert.ok(firstUser.role);
    });

    it('TC-URM-02: Should fetch RBAC role definitions with permission matrix', async () => {
      const roles = await fetchRoleDefinitionsApi();
      
      assert.ok(Array.isArray(roles));
      assert.ok(roles.length >= 4, 'Should contain Administrator, Manager, Supervisor, and Staff roles');
      
      const adminRole = roles.find((r) => r.name === 'Administrator');
      assert.ok(adminRole);
      assert.ok(adminRole.permissions.includes('Manage Roles'));
      assert.ok(adminRole.permissions.includes('Delete Users'));
    });

    it('TC-URM-03: Should fetch system audit trail logs with timestamps and IP addresses', async () => {
      const logs = await fetchAuditLogApi();
      
      assert.ok(Array.isArray(logs));
      assert.ok(logs.length > 0);
      
      const logEntry = logs[0];
      assert.ok(logEntry.id);
      assert.ok(logEntry.action);
      assert.ok(logEntry.user);
      assert.ok(logEntry.timestamp);
      assert.ok(logEntry.ipAddress);
    });
  });

  // ----------------------------------------------------
  // TEST SUITE 2: User Account CRUD Operations
  // ----------------------------------------------------
  describe('2. User Account Creation, Modification & Deletion', () => {
    let createdUserId: string;

    it('TC-URM-04: Should successfully create a new user account and trigger activation email', async () => {
      const newUserPayload: Omit<UserAccount, 'id' | 'lastActive'> = {
        name: 'Solomon Tesfaye',
        avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
        email: 'solomon.t@mseso.et',
        companyName: 'Mseso Security Ops',
        companyId: 'CMP-7001',
        location: 'Addis Ababa',
        role: 'Supervisor',
        department: 'Operations',
        status: 'Pending',
      };

      const created = await addUserApi(newUserPayload);
      
      assert.ok(created);
      assert.ok(created.id);
      assert.strictEqual(created.name, 'Solomon Tesfaye');
      assert.strictEqual(created.email, 'solomon.t@mseso.et');
      assert.strictEqual(created.role, 'Supervisor');
      assert.strictEqual(created.activationSent, true);
      assert.ok(created.activationToken);
      
      createdUserId = created.id;
    });

    it('TC-URM-05: Should send bulk invitation emails to team members', async () => {
      const invitePayload = {
        email: 'team.invite@mseso.et',
        role: 'Staff',
        department: 'Logistics',
      };

      const result = await inviteUserApi(invitePayload);
      assert.strictEqual(result.success, true);
      assert.ok(result.activationToken);
    });

    it('TC-URM-06: Should update an existing user account details and role', async () => {
      const updatePayload: UserAccount = {
        id: 'usr-1',
        name: 'John Doe Updated',
        avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
        email: 'john.doe@example.com',
        companyName: 'Apex Safety Solutions',
        companyId: 'CMP-8012',
        location: 'Bahir Dar',
        role: 'Administrator',
        department: 'Executive IT',
        status: 'Active',
        lastActive: 'Just now',
      };

      const updated = await editUserApi(updatePayload);
      
      assert.ok(updated);
      assert.strictEqual(updated.id, 'usr-1');
      assert.strictEqual(updated.name, 'John Doe Updated');
      assert.strictEqual(updated.department, 'Executive IT');
    });

    it('TC-URM-07: Should soft-delete/remove a user account', async () => {
      const deleteResult = await deleteUserApi(createdUserId || 'usr-3');
      assert.strictEqual(deleteResult.success, true);
    });
  });

  // ----------------------------------------------------
  // TEST SUITE 3: User Registration Approval Workflow
  // ----------------------------------------------------
  describe('3. Registration Approvals & Bulk Actions', () => {
    it('TC-URM-08: Should fetch pending user registration requests and metrics', async () => {
      const data = await fetchUserApprovalsApi();
      
      assert.ok(data);
      assert.ok(data.metrics);
      assert.ok(Array.isArray(data.requests));
      assert.ok(typeof data.metrics.pendingCount === 'number');
      assert.ok(typeof data.metrics.approvedCount === 'number');
      assert.ok(typeof data.metrics.rejectedCount === 'number');
    });

    it('TC-URM-09: Should approve a pending user account registration and dispatch activation email', async () => {
      const approved = await approveUserRequestApi('app-1', 'approve');
      
      assert.ok(approved);
      assert.strictEqual(approved.id, 'app-1');
      assert.strictEqual(approved.status, 'Approved');
    });

    it('TC-URM-10: Should reject a pending user account registration', async () => {
      const rejected = await approveUserRequestApi('app-2', 'reject');
      
      assert.ok(rejected);
      assert.strictEqual(rejected.id, 'app-2');
      assert.strictEqual(rejected.status, 'Rejected');
    });

    it('TC-URM-11: Should bulk approve multiple user registration requests', async () => {
      const targetIds = ['app-3', 'app-4'];
      const bulkApproved = await bulkApproveUsersApi(targetIds);
      
      assert.ok(Array.isArray(bulkApproved));
    });
  });

  // ----------------------------------------------------
  // TEST SUITE 4: Account Activation & Password Setup Workflow
  // ----------------------------------------------------
  describe('4. Account Activation & Password Setup', () => {
    let activationToken: string;

    it('TC-URM-12: Should dispatch activation email containing password setup token upon user creation', async () => {
      const email = 'new.staff@mseso.et';
      const response = await sendActivationEmailApi(email);

      assert.ok(response);
      assert.strictEqual(response.success, true);
      assert.ok(response.activationToken);
      activationToken = response.activationToken;
    });

    it('TC-URM-13: Should activate account and set password using valid activation token', async () => {
      const success = await activateAccountApi(activationToken || 'demo-token', 'SecureNewPassword2026!');
      assert.strictEqual(success, true);
    });
  });
});
