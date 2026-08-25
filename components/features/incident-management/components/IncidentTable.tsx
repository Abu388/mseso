'use client';

import { useMemo } from 'react';
import {
  useReactTable,
  getCoreRowModel,
  getFilteredRowModel,
  flexRender,
  type ColumnDef,
  type ColumnFiltersState
} from '@tanstack/react-table';
import { Eye, Trash2, Pencil, User } from 'lucide-react';
import { Incident, IncidentStatus, IncidentSeverity } from '@/types/incident';
import { SeverityBadge } from './SeverityBadge';
import { StatusSelect } from './StatusSelect';

interface IncidentTableProps {
  data: Incident[];
  globalFilter: string;
  onGlobalFilterChange: (val: string) => void;
  columnFilters: ColumnFiltersState;
  onColumnFiltersChange: (updater: ColumnFiltersState | ((old: ColumnFiltersState) => ColumnFiltersState)) => void;
  columnVisibility: Record<string, boolean>;
  onColumnVisibilityChange: (updater: Record<string, boolean> | ((old: Record<string, boolean>) => Record<string, boolean>)) => void;
  onView: (id: string) => void;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
  onStatusChange: (id: string, newStatus: IncidentStatus) => void;
  statusUpdatingId: string | null;
}

export const IncidentTable = ({
  data,
  globalFilter,
  onGlobalFilterChange,
  columnFilters,
  onColumnFiltersChange,
  columnVisibility,
  onColumnVisibilityChange,
  onView,
  onEdit,
  onDelete,
  onStatusChange,
  statusUpdatingId
}: IncidentTableProps) => {
  const columns = useMemo<ColumnDef<Incident>[]>(
    () => [
      {
        accessorKey: 'id',
        header: 'ID',
        cell: (info) => (
          <span className="font-bold text-gray-900">{info.getValue<string>()}</span>
        )
      },
      {
        accessorKey: 'date',
        header: 'DATE',
        cell: (info) => (
          <span className="text-gray-600">{info.getValue<string>()}</span>
        )
      },
      {
        accessorKey: 'status',
        header: 'STATUS',
        cell: (info) => (
          <StatusSelect
            status={info.getValue() as IncidentStatus}
            onStatusChange={(newStatus) => onStatusChange(info.row.original.id, newStatus)}
            isPending={statusUpdatingId === info.row.original.id}
          />
        ),
        filterFn: 'equals'
      },
      {
        accessorKey: 'severity',
        header: 'SEVERITY',
        cell: (info) => <SeverityBadge severity={info.getValue() as IncidentSeverity} />,
        filterFn: 'equals'
      },
      {
        accessorKey: 'type',
        header: 'TYPE',
        cell: (info) => <span className="text-gray-600">{info.getValue<string>()}</span>,
        filterFn: 'equals'
      },
      {
        accessorKey: 'location',
        header: 'LOCATION',
        cell: (info) => <span className="text-gray-600">{info.getValue<string>()}</span>
      },
      {
        accessorKey: 'description',
        header: 'DESCRIPTION',
        cell: (info) => (
          <span className="text-gray-600 max-w-xs block truncate">{info.getValue<string>()}</span>
        )
      },
      {
        accessorKey: 'assignedTo',
        header: 'ASSIGNED TO',
        cell: (info) => {
          const val = info.getValue<string | null>();
          return val ? (
            <div className="flex items-center gap-2 text-gray-800 font-medium">
              <User className="size-4 text-gray-900 fill-gray-900"/>
              <span>{val}</span>
            </div>
          ) : (
            <span className="italic text-gray-400">Unassigned</span>
          );
        }
      },
      {
        accessorKey: 'lastUpdate',
        header: 'LAST UPDATE',
        cell: (info) => <span className="text-gray-500">{info.getValue<string>()}</span>
      },
      {
        id: 'actions',
        header: 'ACTIONS',
        cell: ({ row }) => (
          <div className="flex items-center justify-end gap-2 text-gray-500">
            <button
              type="button"
              onClick={() => onView(row.original.id)}
              className="p-1 hover:text-gray-900 transition-colors"
              title="View Details"
            >
              <Eye className="size-4.5"/>
            </button>
            <button
              type="button"
              onClick={() => onDelete(row.original.id)}
              className="p-1 hover:text-red-600 transition-colors"
              title="Delete Incident"
            >
              <Trash2 className="size-4.5 text-red-500/80 hover:text-red-600"/>
            </button>
            <button
              type="button"
              onClick={() => onEdit(row.original.id)}
              className="p-1 hover:text-gray-900 transition-colors"
              title="Edit Incident"
            >
              <Pencil className="size-4.5"/>
            </button>
          </div>
        )
      }
    ],
    [onView, onEdit, onDelete, onStatusChange, statusUpdatingId]
  );

  const table = useReactTable({
    data,
    columns,
    state: {
      globalFilter,
      columnFilters,
      columnVisibility
    },
    onGlobalFilterChange,
    onColumnFiltersChange,
    onColumnVisibilityChange,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel()
  });

  return (
    <div className="w-full overflow-x-auto bg-white border border-gray-100 rounded-xl shadow-sm">
      <table className="w-full text-left border-collapse">
        <thead>
          {table.getHeaderGroups().map((headerGroup) => (
            <tr key={headerGroup.id} className="bg-gray-50/70 border-b border-gray-100 text-xs font-bold text-gray-500 uppercase tracking-wider">
              {headerGroup.headers.map((header) => (
                <th
                  key={header.id}
                  className={`py-3.5 px-4 ${header.id === 'actions' ? 'text-right' : ''}`}
                >
                  {header.isPlaceholder
                    ? null
                    : flexRender(header.column.columnDef.header, header.getContext())}
                </th>
              ))}
            </tr>
          ))}
        </thead>
        <tbody className="divide-y divide-gray-100 text-sm text-gray-700">
          {table.getRowModel().rows.length > 0 ? (
            table.getRowModel().rows.map((row) => (
              <tr key={row.id} className="hover:bg-gray-50/50 transition-colors">
                {row.getVisibleCells().map((cell) => (
                  <td
                    key={cell.id}
                    className={`py-4 px-4 whitespace-nowrap ${cell.column.id === 'actions' ? 'text-right' : ''}`}
                  >
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={table.getAllColumns().length} className="py-8 text-center text-gray-400 text-sm">
                No incidents match your search criteria.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};
