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
import { RoleDefinition } from '@/types/user-management';
import { useUserRoleDefinitions } from '@/hooks/queries/useUserRoleDefinitions';
import {
  Shield,
  Users,
  ChevronLeft,
  ChevronRight,
  Search,
  Loader2,
} from 'lucide-react';

export default function RoleDefinitionsTab() {
  const { data: roles, isLoading } = useUserRoleDefinitions();
  const [globalFilter, setGlobalFilter] = useState('');

  const data = roles || [];

  const columns = useMemo<ColumnDef<RoleDefinition>[]>(
    () => [
      {
        accessorKey: 'name',
        header: 'Role',
        cell: (info) => {
          const role = info.getValue<string>();
          const colors: Record<string, string> = {
            Administrator: 'bg-blue-100 text-blue-700',
            Manager: 'bg-sky-100 text-sky-700',
            Supervisor: 'bg-indigo-100 text-indigo-700',
            Staff: 'bg-slate-100 text-slate-600',
          };
          return (
            <div className="flex items-center gap-2.5">
              <div className="flex items-center justify-center size-8 rounded-lg bg-slate-50">
                <Shield className="size-4 text-slate-500" />
              </div>
              <span
                className={`px-3 py-1 rounded-full text-[11px] font-semibold ${colors[role] || 'bg-slate-100 text-slate-600'}`}
              >
                {role}
              </span>
            </div>
          );
        },
      },
      {
        accessorKey: 'description',
        header: 'Description',
        cell: (info) => (
          <span className="text-xs text-slate-600 max-w-xs block">
            {info.getValue<string>()}
          </span>
        ),
      },
      {
        accessorKey: 'userCount',
        header: 'Users',
        cell: (info) => (
          <div className="flex items-center gap-1.5 text-xs text-slate-700">
            <Users className="size-3.5 text-slate-400" />
            <span className="font-semibold">{info.getValue<number>()}</span>
          </div>
        ),
      },
      {
        accessorKey: 'permissions',
        header: 'Permissions',
        cell: (info) => {
          const perms = info.getValue<string[]>();
          const visible = perms.slice(0, 3);
          const hidden = perms.slice(3);
          return (
            <div className="flex flex-wrap gap-1 max-w-md">
              {visible.map((p) => (
                <span
                  key={p}
                  className="px-2 py-0.5 bg-slate-50 border border-slate-100 rounded text-[10px] font-medium text-slate-600"
                >
                  {p}
                </span>
              ))}
              {hidden.length > 0 && (
                <span className="relative group/tooltip">
                  <span className="px-2 py-0.5 text-[10px] font-medium text-slate-400 cursor-default">
                    +{hidden.length} more
                  </span>
                  <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-56 bg-slate-900 text-white text-[11px] font-medium rounded-xl px-3 py-2.5 shadow-xl opacity-0 invisible group-hover/tooltip:opacity-100 group-hover/tooltip:visible transition-all duration-200 z-50 pointer-events-none">
                    <span className="flex flex-wrap gap-1.5">
                      {hidden.map((p) => (
                        <span
                          key={p}
                          className="inline-block px-2 py-0.5 bg-white/10 border border-white/10 rounded text-[10px]"
                        >
                          {p}
                        </span>
                      ))}
                    </span>
                    <span className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-slate-900" />
                  </span>
                </span>
              )}
            </div>
          );
        },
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
    initialState: { pagination: { pageSize: 5 } },
  });

  if (isLoading) {
    return (
      <div className="p-12 flex items-center justify-center gap-2 text-slate-400">
        <Loader2 className="size-6 animate-spin text-blue-600" />
        <span className="text-xs font-medium">Loading roles...</span>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-slate-900">
          Role Definitions
        </h2>
        <div className="relative">
          <Search className="size-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={globalFilter ?? ''}
            onChange={(e) => setGlobalFilter(e.target.value)}
            placeholder="Search roles..."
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
            {table.getRowModel().rows.map((row) => (
              <tr
                key={row.id}
                className="hover:bg-slate-50/50 transition-colors"
              >
                {row.getVisibleCells().map((cell) => (
                  <td key={cell.id} className="py-4 px-4">
                    {flexRender(
                      cell.column.columnDef.cell,
                      cell.getContext(),
                    )}
                  </td>
                ))}
              </tr>
            ))}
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
