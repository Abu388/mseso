'use client';

import { useState } from 'react';
import { Loader2, AlertTriangle } from 'lucide-react';
import { useUserManagement } from '@/hooks/queries/useUserManagement';
import UserStatsCards from './UserStatsCards';
import UserAccountsTable from './UserAccountsTable';
import AddUserModal from './AddUserModal';
import InviteUsersModal from './InviteUsersModal';
import EditUserModal from './EditUserModal';
import DeleteUserModal from './DeleteUserModal';
import type { UserAccount } from '@/types/user-management';

export default function UserRoleManagementView() {
  const { data, isLoading, error } = useUserManagement();

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [inviteModalOpen, setInviteModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<UserAccount | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<UserAccount | null>(null);

  if (isLoading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center text-gray-400 gap-4">
        <div className="relative">
          <Loader2 className="animate-spin size-8 text-blue-600" />
          <div className="absolute inset-0 animate-ping rounded-full bg-blue-400/20 size-8" />
        </div>
        <p className="text-sm font-medium">Loading User & Role Management...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center text-red-500 gap-4 bg-red-50/50 rounded-3xl p-8 border border-red-100">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-red-100">
          <AlertTriangle className="size-7" />
        </div>
        <div className="text-center">
          <p className="font-semibold text-base text-red-700">
            Connection Error
          </p>
          <p className="text-sm text-red-400 mt-1">
            Failed to load user management data.
          </p>
        </div>
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="space-y-6 sm:space-y-8 animate-fade-in-up">
      <UserStatsCards stats={data.stats} />

      <UserAccountsTable
        users={data.users}
        onAddUser={() => setAddModalOpen(true)}
        onInviteUsers={() => setInviteModalOpen(true)}
        onExportData={() => {
          const csv = [
            'Name,Email,Company Name,Company Unique ID,Location,Role,Department,Status,Last Active',
            ...data.users.map(
              (u) =>
                `"${u.name}","${u.email}","${u.companyName || ''}","${u.companyId || ''}","${u.location}","${u.role}","${u.department}","${u.status}","${u.lastActive}"`,
            ),
          ].join('\n');
          const blob = new Blob([csv], { type: 'text/csv' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = 'users-export.csv';
          a.click();
          URL.revokeObjectURL(url);
        }}
        onEditUser={(user) => setEditTarget(user)}
        onDeleteUser={(user) => setDeleteTarget(user)}
      />

      <AddUserModal
        isOpen={addModalOpen}
        onClose={() => setAddModalOpen(false)}
      />
      <InviteUsersModal
        isOpen={inviteModalOpen}
        onClose={() => setInviteModalOpen(false)}
      />
      <EditUserModal
        isOpen={editTarget !== null}
        onClose={() => setEditTarget(null)}
        user={editTarget}
      />
      <DeleteUserModal
        isOpen={deleteTarget !== null}
        onClose={() => setDeleteTarget(null)}
        userId={deleteTarget?.id ?? null}
        userName={deleteTarget?.name ?? ''}
      />
    </div>
  );
}
