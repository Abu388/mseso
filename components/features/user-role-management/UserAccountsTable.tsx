'use client';

import { useState, useMemo, useCallback } from 'react';
import {
  useReactTable,
  getCoreRowModel,
  getPaginationRowModel,
  getFilteredRowModel,
  flexRender,
  type ColumnDef,
} from '@tanstack/react-table';
import {
  Plus,
  Upload,
  Download,
  Search,
  Pencil,
  Trash2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { UserAccount, UserRole, UserStatus } from '@/types/user-management';
import UserAccountApprovalTab from './UserAccountApprovalTab';
import RoleDefinitionsTab from './RoleDefinitionsTab';
import AuditLogTab from './AuditLogTab';

type Tab = 'users' | 'roles' | 'audit' | 'approvals';

const TABS: { key: Tab; label: string }[] = [
  { key: 'users', label: 'User Accounts' },
  { key: 'roles', label: 'Role Definitions' },
  { key: 'audit', label: 'Audit Log' },
  { key: 'approvals', label: 'User Account Approval' },
];

const ROLE_BADGE_COLORS: Record<UserRole, string> = {
  Administrator: 'bg-blue-100 text-blue-700',
  Manager: 'bg-sky-100 text-sky-700',
  Supervisor: 'bg-indigo-100 text-indigo-700',
  Staff: 'bg-slate-100 text-slate-600',
};

const STATUS_BADGE_COLORS: Record<UserStatus, string> = {
  Active: 'bg-emerald-100 text-emerald-700',
  Inactive: 'bg-red-100 text-red-700',
  Pending: 'bg-amber-100 text-amber-800',
};

interface Props {
  users: UserAccount[];
  onAddUser: () => void;
  onInviteUsers: () => void;
  onExportData: () => void;
  onEditUser: (user: UserAccount) => void;
  onDeleteUser: (user: UserAccount) => void;
}

export default function UserAccountsTable({
  users,
  onAddUser,
  onInviteUsers,
  onExportData,
  onEditUser,
  onDeleteUser,
}: Props) {
  const [globalFilter, setGlobalFilter] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [activeTab, setActiveTab] = useState<Tab>('users');

  const filteredData = useMemo(() => {
    return users.filter((u) => {
      const matchRole = roleFilter === 'All' || u.role === roleFilter;
      const matchStatus = statusFilter === 'All' || u.status === statusFilter;
      return matchRole && matchStatus;
    });
  }, [users, roleFilter, statusFilter]);

  const columns = useMemo<ColumnDef<UserAccount>[]>(
    () => [
      {
        accessorKey: 'name',
        header: 'User',
        cell: ({ row }) => {
          const avatarUrl = row.original.avatarUrl?.trim();
          const initial = row.original.name ? row.original.name.charAt(0).toUpperCase() : '?';
          return (
            <div className="flex items-center gap-3">
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt={row.original.name}
                  className="size-8 rounded-full object-cover border border-slate-200"
                />
              ) : (
                <div className="size-8 rounded-full bg-slate-100 flex items-center justify-center text-xs font-semibold text-slate-600 border border-slate-200">
                  {initial}
                </div>
              )}
              <span className="text-xs font-semibold text-slate-900">
                {row.original.name}
              </span>
            </div>
          );
        },
      },
      {
        accessorKey: 'email',
        header: 'Email',
        cell: (info) => (
          <span className="text-xs text-slate-500">
            {info.getValue<string>()}
          </span>
        ),
      },
      {
        accessorKey: 'companyName',
        header: 'Company',
        cell: ({ row }) => (
          <div className="flex flex-col">
            <span className="text-xs font-medium text-slate-800">
              {row.original.companyName || 'N/A'}
            </span>
            {row.original.companyId && (
              <span className="text-[10px] text-slate-400 font-mono">
                {row.original.companyId}
              </span>
            )}
          </div>
        ),
      },
      {
        accessorKey: 'location',
        header: 'Location',
        cell: (info) => (
          <span className="text-xs text-slate-700 font-medium">
            {info.getValue<string>()}
          </span>
        ),
      },
      {
        accessorKey: 'role',
        header: 'Role',
        cell: (info) => {
          const role = info.getValue<UserRole>();
          return (
            <span
              className={`px-3 py-1 rounded-full text-[11px] font-semibold ${ROLE_BADGE_COLORS[role]}`}
            >
              {role}
            </span>
          );
        },
      },
      {
        accessorKey: 'department',
        header: 'Department',
        cell: (info) => (
          <span className="text-xs text-slate-700">
            {info.getValue<string>()}
          </span>
        ),
      },
      {
        accessorKey: 'status',
        header: 'Status',
        cell: (info) => {
          const status = info.getValue<UserStatus>();
          return (
            <span
              className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${STATUS_BADGE_COLORS[status]}`}
            >
              {status}
            </span>
          );
        },
      },
      {
        accessorKey: 'lastActive',
        header: 'Last Active',
        cell: (info) => (
          <span className="text-xs text-slate-500">
            {info.getValue<string>()}
          </span>
        ),
      },
      {
        id: 'actions',
        header: '',
        cell: ({ row }) => (
          <div className="flex items-center justify-end gap-2 text-slate-400">
            <button
              type="button"
              className="hover:text-slate-700 transition-colors p-1"
              title="Edit User"
              onClick={() => onEditUser(row.original)}
            >
              <Pencil className="size-4" />
            </button>
            <button
              type="button"
              className="p-1 transition-colors"
              title="Delete User"
              onClick={() => onDeleteUser(row.original)}
            >
              <Trash2 className="size-4 text-red-400 hover:text-red-600" />
            </button>
          </div>
        ),
      },
    ],
    [onEditUser, onDeleteUser],
  );

  const table = useReactTable({
    data: filteredData,
    columns,
    state: { globalFilter },
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize: 5 } },
  });

  const handleTabChange = useCallback((tab: Tab) => setActiveTab(tab), []);

  return (
    <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-xs space-y-6">
      {/* Secondary Tab Navigation */}
      <div className="flex items-center gap-8 border-b border-slate-100 text-xs font-semibold text-slate-500">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => handleTabChange(tab.key)}
            className={`pb-3 transition-colors ${
              activeTab === tab.key
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'hover:text-slate-800'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'approvals' && <UserAccountApprovalTab />}
      {activeTab === 'roles' && <RoleDefinitionsTab />}
      {activeTab === 'audit' && <AuditLogTab />}

      {activeTab === 'users' && (
        <>
          {/* Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            {/* Action Buttons */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onAddUser}
                className="flex items-center gap-1.5 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold shadow-xs transition-colors"
              >
                <Plus className="size-4" />
                Add New User
              </button>
              <button
                type="button"
                onClick={onInviteUsers}
                className="flex items-center gap-1.5 px-3.5 py-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 rounded-xl text-xs font-semibold shadow-2xs transition-colors"
              >
                <Upload className="size-3.5" />
                Invite Users
              </button>
              <button
                type="button"
                onClick={onExportData}
                className="flex items-center gap-1.5 px-3.5 py-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 rounded-xl text-xs font-semibold shadow-2xs transition-colors"
              >
                <Download className="size-3.5" />
                Export Data
              </button>
            </div>

            {/* Filters & Search */}
            <div className="flex items-center gap-2 flex-1 sm:flex-initial">
              {/* Roles Filter */}
              <div className="relative">
                <select
                  value={roleFilter}
                  onChange={(e) => setRoleFilter(e.target.value)}
                  className="appearance-none bg-white border border-slate-200 rounded-xl py-2 pl-3 pr-8 text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 cursor-pointer shadow-2xs"
                >
                  <option value="All">All Roles</option>
                  <option value="Administrator">Administrator</option>
                  <option value="Manager">Manager</option>
                  <option value="Supervisor">Supervisor</option>
                  <option value="Staff">Staff</option>
                </select>
                <ChevronDown className="size-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>

              {/* Status Filter */}
              <div className="relative">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="appearance-none bg-white border border-slate-200 rounded-xl py-2 pl-3 pr-8 text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 cursor-pointer shadow-2xs"
                >
                  <option value="All">All Statuses</option>
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                  <option value="Pending">Pending</option>
                </select>
                <ChevronDown className="size-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>

              {/* Search Input */}
              <div className="relative min-w-[200px]">
                <Search className="size-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={globalFilter ?? ''}
                  onChange={(e) => setGlobalFilter(e.target.value)}
                  placeholder="Search users..."
                  className="w-full bg-white border border-slate-200 rounded-xl py-2 pl-8 pr-3 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 shadow-2xs"
                />
              </div>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                {table.getHeaderGroups().map((headerGroup) => (
                  <tr
                    key={headerGroup.id}
                    className="border-b border-slate-100 text-[11px] font-bold text-slate-400 uppercase tracking-wider"
                  >
                    {headerGroup.headers.map((header) => (
                      <th
                        key={header.id}
                        className={`py-3 px-3 ${
                          header.id === 'actions' ? 'text-right' : ''
                        }`}
                      >
                        {header.isPlaceholder
                          ? null
                          : flexRender(
                              header.column.columnDef.header,
                              header.getContext(),
                            )}
                      </th>
                    ))}
                  </tr>
                ))}
              </thead>
              <tbody className="divide-y divide-slate-100">
                {table.getRowModel().rows.length > 0 ? (
                  table.getRowModel().rows.map((row) => (
                    <tr
                      key={row.id}
                      className="hover:bg-slate-50/50 transition-colors"
                    >
                      {row.getVisibleCells().map((cell) => (
                        <td
                          key={cell.id}
                          className={`py-4 px-3 whitespace-nowrap ${
                            cell.column.id === 'actions' ? 'text-right' : ''
                          }`}
                        >
                          {flexRender(
                            cell.column.columnDef.cell,
                            cell.getContext(),
                          )}
                        </td>
                      ))}
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={table.getAllColumns().length}
                      className="py-8 text-center text-slate-400 text-sm"
                    >
                      No users match your search criteria.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex items-center gap-3 pt-2 text-xs font-semibold text-slate-600">
            <button
              type="button"
              onClick={() => table.previousPage()}
              disabled={!table.getCanPreviousPage()}
              className="flex items-center gap-1 hover:text-slate-900 disabled:opacity-40 transition-colors"
            >
              <ChevronLeft className="size-4" />
              Previous
            </button>

            <div className="flex items-center gap-1">
              {Array.from(
                { length: table.getPageCount() },
                (_, i) => i + 1,
              ).map((page) => (
                <button
                  key={page}
                  type="button"
                  onClick={() => table.setPageIndex(page - 1)}
                  className={`size-7 rounded-lg flex items-center justify-center transition-colors ${
                    table.getState().pagination.pageIndex === page - 1
                      ? 'bg-slate-100 text-slate-900 font-bold'
                      : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {page}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => table.nextPage()}
              disabled={!table.getCanNextPage()}
              className="flex items-center gap-1 hover:text-slate-900 disabled:opacity-40 transition-colors"
            >
              Next
              <ChevronRight className="size-4" />
            </button>
          </div>
        </>
      )}
    </div>
  );
}
