'use client';

import { useState, useMemo, useCallback, useEffect } from 'react';
import {
  useReactTable,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  flexRender,
  type ColumnDef,
  type RowSelectionState,
} from '@tanstack/react-table';
import { PendingUserApproval } from '@/types/user-approval';
import {
  useUserApprovalData,
  useApproveUser,
  useBulkApprove,
} from '@/hooks/queries/useUserApproval';
import {
  Eye,
  Check,
  X,
  Search,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Loader2,
} from 'lucide-react';
import ViewUserModal from './ViewUserModal';

const STATUS_METRIC_STYLES = [
  {
    key: 'pendingCount',
    label: 'Pending',
    bg: 'bg-indigo-50/70',
    border: 'border-indigo-100',
    text: 'text-indigo-900',
    value: 'text-indigo-900',
  },
  {
    key: 'approvedCount',
    label: 'Approved',
    bg: 'bg-emerald-50',
    border: 'border-emerald-100',
    text: 'text-emerald-800',
    value: 'text-emerald-700',
  },
  {
    key: 'rejectedCount',
    label: 'Rejected',
    bg: 'bg-rose-50',
    border: 'border-rose-100',
    text: 'text-rose-800',
    value: 'text-rose-700',
  },
  {
    key: 'companyEmailsCount',
    label: 'Company Emails',
    bg: 'bg-amber-50',
    border: 'border-amber-100',
    text: 'text-amber-800',
    value: 'text-amber-700',
  },
  {
    key: 'otherEmailsCount',
    label: 'Other Emails',
    bg: 'bg-cyan-50',
    border: 'border-cyan-100',
    text: 'text-cyan-800',
    value: 'text-cyan-700',
  },
] as const;

export default function UserAccountApprovalTab() {
  const { data, isLoading } = useUserApprovalData();
  const { mutate: handleDecision, isPending: isDeciding } = useApproveUser();
  const { mutate: handleBulkApprove, isPending: isBulkApproving } =
    useBulkApprove();

  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
  const [globalFilter, setGlobalFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('Pending');
  const [autoApproveCompany, setAutoApproveCompany] = useState(false);
  const [viewTarget, setViewTarget] = useState<PendingUserApproval | null>(
    null,
  );

  const requests = useMemo(() => data?.requests || [], [data?.requests]);
  const metrics = data?.metrics;

  const selectedIds = useMemo(() => {
    return Object.keys(rowSelection)
      .map((idx) => requests[Number(idx)]?.id)
      .filter(Boolean);
  }, [rowSelection, requests]);

  const handleBulkApproveClick = useCallback(() => {
    if (selectedIds.length === 0) return;
    handleBulkApprove(selectedIds, {
      onSuccess: () => setRowSelection({}),
    });
  }, [selectedIds, handleBulkApprove]);

  const handleAutoApproveToggle = useCallback(() => {
    const next = !autoApproveCompany;
    setAutoApproveCompany(next);
    if (next) {
      const companyIds = requests
        .filter((r) => r.isCompanyEmail && r.status === 'Pending')
        .map((r) => r.id);
      if (companyIds.length > 0) {
        handleBulkApprove(companyIds);
      }
    }
  }, [autoApproveCompany, requests, handleBulkApprove]);

  const columns = useMemo<ColumnDef<PendingUserApproval>[]>(
    () => [
      {
        id: 'select',
        header: ({ table }) => (
          <input
            type="checkbox"
            checked={table.getIsAllPageRowsSelected()}
            onChange={table.getToggleAllPageRowsSelectedHandler()}
            className="size-4 rounded border-slate-300 text-indigo-900 focus:ring-indigo-500 cursor-pointer"
          />
        ),
        cell: ({ row }) => (
          <input
            type="checkbox"
            checked={row.getIsSelected()}
            onChange={row.getToggleSelectedHandler()}
            className="size-4 rounded border-slate-300 text-indigo-900 focus:ring-indigo-500 cursor-pointer"
          />
        ),
      },
      {
        accessorKey: 'fullName',
        header: 'Full Name',
        cell: (info) => (
          <span className="text-xs font-bold text-slate-900">
            {info.getValue<string>()}
          </span>
        ),
      },
      {
        accessorKey: 'email',
        header: 'Email',
        cell: (info) => (
          <span className="text-xs text-slate-600 font-normal">
            {info.getValue<string>()}
          </span>
        ),
      },
      {
        accessorKey: 'department',
        header: 'Department',
        cell: (info) => (
          <span className="text-xs text-slate-700 font-normal">
            {info.getValue<string>()}
          </span>
        ),
      },
      {
        accessorKey: 'deviceType',
        header: 'Device Type',
        cell: (info) => (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-blue-50 text-blue-600">
            {info.getValue<string>()}
          </span>
        ),
      },
      {
        accessorKey: 'registrationDate',
        header: 'Registration Date',
        cell: (info) => (
          <span className="text-xs text-slate-600">
            {info.getValue<string>()}
          </span>
        ),
      },
      {
        accessorKey: 'primaryLocation',
        header: 'Primary Location',
        cell: (info) => (
          <span className="text-xs text-slate-700">
            {(info.getValue<string | undefined>()) || ''}
          </span>
        ),
      },
      {
        id: 'status',
        accessorFn: (row) => row.status,
        header: 'Status',
        cell: (info) => {
          const status = info.getValue<string>();
          const color =
            status === 'Approved'
              ? 'bg-emerald-50 text-emerald-700 border-emerald-200/50'
              : status === 'Rejected'
                ? 'bg-rose-50 text-rose-700 border-rose-200/50'
                : 'bg-amber-50 text-amber-700 border-amber-200/50';
          return (
            <span
              className={`px-3 py-0.5 rounded-full text-[11px] font-semibold border ${color}`}
            >
              {status}
            </span>
          );
        },
      },
      {
        id: 'actions',
        header: 'Actions',
        cell: ({ row }) => {
          const isPending = row.original.status === 'Pending';
          return (
            <div className="flex items-center gap-3">
              <button
                type="button"
                className="text-slate-600 hover:text-slate-900 transition-colors"
                title="View Details"
                onClick={() => setViewTarget(row.original)}
              >
                <Eye className="size-4" />
              </button>
              <button
                type="button"
                className="text-red-500 hover:text-red-700 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                title="Reject"
                disabled={!isPending || isDeciding}
                onClick={() =>
                  handleDecision({
                    userId: row.original.id,
                    action: 'reject',
                  })
                }
              >
                <X className="size-4 stroke-[2.5]" />
              </button>
              <button
                type="button"
                className="text-emerald-600 hover:text-emerald-800 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                title="Approve"
                disabled={!isPending || isDeciding}
                onClick={() =>
                  handleDecision({
                    userId: row.original.id,
                    action: 'approve',
                  })
                }
              >
                <Check className="size-4 stroke-[2.5]" />
              </button>
            </div>
          );
        },
      },
    ],
    [handleDecision, isDeciding],
  );

  const table = useReactTable({
    data: requests,
    columns,
    state: {
      rowSelection,
      globalFilter,
    },
    onRowSelectionChange: setRowSelection,
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize: 5 } },
  });

  useEffect(() => {
    const statusCol = table.getColumn('status');
    if (!statusCol) return;
    if (statusFilter === 'All') {
      statusCol.setFilterValue(undefined);
    } else {
      statusCol.setFilterValue(statusFilter);
    }
    table.setPageIndex(0);
  }, [statusFilter, table]);

  if (isLoading) {
    return (
      <div className="p-12 flex items-center justify-center gap-2 text-slate-400">
        <Loader2 className="size-6 animate-spin text-indigo-900" />
        <span className="text-xs font-medium">
          Loading approval requests...
        </span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Top 5 Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        {STATUS_METRIC_STYLES.map((card) => (
          <div
            key={card.key}
            className={`${card.bg} border ${card.border} rounded-2xl p-5 shadow-2xs`}
          >
            <p className={`text-xs font-semibold ${card.text}`}>{card.label}</p>
            <h3 className={`text-2xl font-bold ${card.value} mt-2`}>
              {metrics?.[card.key] || 0}
            </h3>
          </div>
        ))}
      </div>

      {/* Main Table Card Container */}
      <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-xs space-y-6">
        {/* Review Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-lg font-bold text-slate-900">
            Pending Users Review
          </h2>

          <div className="flex flex-wrap items-center gap-3">
            {/* Search */}
            <div className="relative">
              <Search className="size-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={globalFilter ?? ''}
                onChange={(e) => setGlobalFilter(e.target.value)}
                placeholder="Search users..."
                className="bg-white border border-slate-200 rounded-xl py-2 pl-8 pr-3 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 w-48 shadow-2xs"
              />
            </div>

            {/* Status Dropdown */}
            <div className="relative">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="appearance-none bg-white border border-slate-200 rounded-xl py-2 pl-3.5 pr-8 text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 shadow-2xs cursor-pointer"
              >
                <option value="All">All Statuses</option>
                <option value="Pending">Pending</option>
                <option value="Approved">Approved</option>
                <option value="Rejected">Rejected</option>
              </select>
              <ChevronDown className="size-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>

            {/* Auto-approve Switch */}
            <label className="flex items-center gap-2.5 bg-white border border-slate-200 rounded-xl py-2 px-3 text-xs font-medium text-slate-700 cursor-pointer shadow-2xs">
              <button
                type="button"
                role="switch"
                aria-checked={autoApproveCompany}
                onClick={handleAutoApproveToggle}
                className={`w-9 h-5 rounded-full transition-colors relative flex items-center ${
                  autoApproveCompany ? 'bg-indigo-900' : 'bg-slate-300'
                }`}
              >
                <span
                  className={`size-4 bg-white rounded-full transition-transform ml-0.5 shadow-xs ${
                    autoApproveCompany ? 'translate-x-4' : 'translate-x-0'
                  }`}
                />
              </button>
              <span>Auto-approve known company emails</span>
            </label>

            {/* Bulk Approve CTA */}
            <button
              type="button"
              onClick={handleBulkApproveClick}
              disabled={selectedIds.length === 0 || isBulkApproving}
              className="bg-[#2D336B] hover:bg-[#222752] disabled:opacity-40 disabled:cursor-not-allowed text-white px-5 py-2 rounded-xl text-xs font-bold transition-colors shadow-xs flex items-center gap-2"
            >
              {isBulkApproving && (
                <Loader2 className="size-3.5 animate-spin" />
              )}
              Bulk Approve
              {selectedIds.length > 0 && (
                <span className="bg-white/20 px-1.5 py-0.5 rounded-md text-[10px]">
                  {selectedIds.length}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* TanStack Table */}
        <div className="overflow-x-auto border border-slate-100 rounded-2xl">
          <table className="w-full text-left border-collapse">
            <thead>
              {table.getHeaderGroups().map((headerGroup) => (
                <tr
                  key={headerGroup.id}
                  className="border-b border-slate-100 text-slate-500 text-[11px] font-semibold"
                >
                  {headerGroup.headers.map((header) => (
                    <th key={header.id} className="py-3 px-3.5">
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
                        className="py-3.5 px-3.5 whitespace-nowrap"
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
                    No approval requests match your criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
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
      </div>

      <ViewUserModal
        isOpen={viewTarget !== null}
        onClose={() => setViewTarget(null)}
        user={viewTarget}
      />
    </div>
  );
}
