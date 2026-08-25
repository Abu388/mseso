'use client';

import { useState, useMemo } from 'react';
import {
  useReactTable,
  getCoreRowModel,
  getPaginationRowModel,
  getFilteredRowModel,
  flexRender,
  type ColumnDef,
} from '@tanstack/react-table';
import { AuditLogEntry, AuditAction } from '@/types/user-management';
import { useUserAuditLog } from '@/hooks/queries/useUserAuditLog';
import {
  ChevronLeft,
  ChevronRight,
  Search,
  Loader2,
  Activity,
} from 'lucide-react';

const ACTION_BADGE_COLORS: Record<AuditAction, string> = {
  'User Created': 'bg-emerald-50 text-emerald-700',
  'User Updated': 'bg-blue-50 text-blue-700',
  'User Deleted': 'bg-red-50 text-red-700',
  'Role Assigned': 'bg-indigo-50 text-indigo-700',
  'Login Attempt': 'bg-amber-50 text-amber-700',
  'Password Reset': 'bg-orange-50 text-orange-700',
  'Account Activated': 'bg-teal-50 text-teal-700',
  'Account Suspended': 'bg-rose-50 text-rose-700',
};

export default function AuditLogTab() {
  const { data: logEntries, isLoading } = useUserAuditLog();
  const [globalFilter, setGlobalFilter] = useState('');

  const data = logEntries || [];

  const columns = useMemo<ColumnDef<AuditLogEntry>[]>(
    () => [
      {
        accessorKey: 'timestamp',
        header: 'Timestamp',
        cell: (info) => (
          <span className="text-xs text-slate-500 font-mono">
            {info.getValue<string>()}
          </span>
        ),
      },
      {
        accessorKey: 'user',
        header: 'User',
        cell: (info) => (
          <span className="text-xs font-semibold text-slate-900">
            {info.getValue<string>()}
          </span>
        ),
      },
      {
        accessorKey: 'action',
        header: 'Action',
        cell: (info) => {
          const action = info.getValue<AuditAction>();
          return (
            <span
              className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${ACTION_BADGE_COLORS[action]}`}
            >
              {action}
            </span>
          );
        },
      },
      {
        accessorKey: 'target',
        header: 'Target',
        cell: (info) => (
          <span className="text-xs text-slate-700">
            {info.getValue<string>()}
          </span>
        ),
      },
      {
        accessorKey: 'details',
        header: 'Details',
        cell: (info) => (
          <span className="text-xs text-slate-500 max-w-xs block truncate">
            {info.getValue<string>()}
          </span>
        ),
      },
      {
        accessorKey: 'ipAddress',
        header: 'IP Address',
        cell: (info) => (
          <span className="text-xs text-slate-400 font-mono">
            {info.getValue<string>()}
          </span>
        ),
      },
    ],
    [],
  );

  const table = useReactTable({
    data,
    columns,
    state: { globalFilter },
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize: 8 } },
  });

  if (isLoading) {
    return (
      <div className="p-12 flex items-center justify-center gap-2 text-slate-400">
        <Loader2 className="size-6 animate-spin text-blue-600" />
        <span className="text-xs font-medium">Loading audit log...</span>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <h2 className="text-lg font-bold text-slate-900">Audit Log</h2>
          <span className="px-2 py-0.5 bg-slate-100 rounded-full text-[10px] font-bold text-slate-500">
            {data.length} entries
          </span>
        </div>
        <div className="relative">
          <Search className="size-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={globalFilter ?? ''}
            onChange={(e) => setGlobalFilter(e.target.value)}
            placeholder="Search audit log..."
            className="bg-white border border-slate-200 rounded-xl py-2 pl-8 pr-3 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 w-48 shadow-2xs"
          />
        </div>
      </div>

      <div className="overflow-x-auto border border-slate-100 rounded-2xl">
        <table className="w-full text-left border-collapse">
          <thead>
            {table.getHeaderGroups().map((headerGroup) => (
              <tr
                key={headerGroup.id}
                className="border-b border-slate-100 text-[11px] font-bold text-slate-400 uppercase tracking-wider"
              >
                {headerGroup.headers.map((header) => (
                  <th key={header.id} className="py-3 px-4">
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
                    <td key={cell.id} className="py-3.5 px-4">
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
                  <Activity className="size-5 mx-auto mb-2 text-slate-300" />
                  No audit entries match your search.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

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
  );
}
