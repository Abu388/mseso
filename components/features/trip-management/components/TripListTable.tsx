'use client';

import { useMemo } from 'react';
import {
  useReactTable,
  getCoreRowModel,
  flexRender,
  type ColumnDef
} from '@tanstack/react-table';
import {
  Eye,
  Trash2,
  Pencil,
  ArrowRight,
  CircleAlert
} from 'lucide-react';
import { Trip, RiskLevel } from '@/types/trip';
import { cn } from '@/lib/utils';

const RISK_STYLES: Record<RiskLevel, string> = {
  LOW: 'bg-blue-50 text-blue-700 ring-blue-200',
  MEDIUM: 'bg-amber-50 text-amber-700 ring-amber-200',
  HIGH: 'bg-red-50 text-red-700 ring-red-200',
  CRITICAL: 'bg-red-100 text-red-800 ring-red-300'
};

const RISK_LABELS: Record<RiskLevel, string> = {
  LOW: 'Low',
  MEDIUM: 'Medium',
  HIGH: 'High',
  CRITICAL: 'Critical'
};

interface TripListTableProps {
  data: Trip[];
  onView: (id: number) => void;
  onEdit: (id: number) => void;
  onDelete: (id: number) => void;
  selectedTripId: number | null;
  onSelectTrip: (trip: Trip) => void;
}

export const TripListTable = ({
  data,
  onView,
  onEdit,
  onDelete,
  selectedTripId,
  onSelectTrip
}: TripListTableProps) => {
  const columns = useMemo<ColumnDef<Trip>[]>(
    () => [
      {
        accessorKey: 'title',
        header: 'TRIP TITLE',
        cell: (info) => (
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-900">{info.getValue<string>()}</span>
          </div>
        )
      },
      {
        id: 'route',
        header: 'ROUTE',
        cell: ({ row }) => {
          const trip = row.original;
          return (
            <div className="flex flex-col gap-3 min-w-[250px] py-1">
              {/* Origin */}
              <div className="flex items-start gap-2">
                <div className="mt-1.5 w-2 h-2 rounded-full bg-blue-500 shrink-0"></div>
                <div className="flex flex-col overflow-hidden">
                  <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider leading-tight">
                    Origin
                  </span>
                  <span 
                    className="text-sm text-slate-700 font-medium line-clamp-1" 
                    title={trip.start_label}
                  >
                    {trip.start_label}
                  </span>
                </div>
              </div>

              {/* Destination */}
              <div className="flex items-start gap-2">
                <div className="mt-1.5 w-2 h-2 rounded-full bg-purple-500 shrink-0"></div>
                <div className="flex flex-col overflow-hidden">
                  <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider leading-tight">
                    Destination
                  </span>
                  <span 
                    className="text-sm text-slate-700 font-medium line-clamp-1" 
                    title={trip.end_label}
                  >
                    {trip.end_label}
                  </span>
                </div>
              </div>
            </div>
          );
        }
      },
      {
        id: 'dates',
        header: 'DATES',
        cell: ({ row }) => {
          const trip = row.original;
          return (
            <div className="text-xs">
              <p className="text-slate-700 font-medium">{trip.start_date}</p>
              <p className="text-slate-400">to {trip.end_date}</p>
            </div>
          );
        }
      },
      {
        accessorKey: 'worker_ids',
        header: 'WORKERS',
        cell: (info) => {
          const workerIds = info.getValue<number[]>() ?? [];
          const visible = workerIds.slice(0, 3);
          const overflow = workerIds.length - 3;
          const colors = ['bg-blue-500', 'bg-violet-500', 'bg-emerald-500', 'bg-amber-500', 'bg-rose-500', 'bg-cyan-500'];

          return (
            <div className="flex items-center -space-x-1.5">
              {visible.map((id, i) => (
                <div
                  key={id}
                  title={`Worker #${id}`}
                  className={cn(
                    'size-7 rounded-full border-2 border-white text-white text-[10px] font-bold flex items-center justify-center shadow-xs',
                    colors[i % colors.length]
                  )}
                >
                  #{id}
                </div>
              ))}
              {overflow > 0 && (
                <div className="size-7 rounded-full bg-slate-200 border-2 border-white text-slate-600 text-[10px] font-bold flex items-center justify-center">
                  +{overflow}
                </div>
              )}
            </div>
          );
        }
      },
      {
        accessorKey: 'risk_level',
        header: 'RISK',
        cell: (info) => {
          const risk = info.getValue<RiskLevel>();
          return (
            <span className={cn('inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ring-1 ring-inset', RISK_STYLES[risk])}>
              {risk === 'HIGH' || risk === 'CRITICAL' ? <CircleAlert className="size-3" /> : null}
              {RISK_LABELS[risk] ?? risk}
            </span>
          );
        }
      },
      {
        id: 'actions',
        header: 'ACTIONS',
        cell: ({ row }) => (
          <div className="flex items-center justify-end gap-1">
            <button
              type="button"
              onClick={() => onView(row.original.id)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-all"
              title="View Details"
            >
              <Eye className="size-4" />
            </button>
            <button
              type="button"
              onClick={() => onEdit(row.original.id)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-amber-600 hover:bg-amber-50 transition-all"
              title="Edit Trip"
            >
              <Pencil className="size-4" />
            </button>
            <button
              type="button"
              onClick={() => onDelete(row.original.id)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-all"
              title="Delete Trip"
            >
              <Trash2 className="size-4" />
            </button>
          </div>
        )
      }
    ],
    [onView, onEdit, onDelete]
  );

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel()
  });

  return (
    <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-100 bg-linear-to-r from-gray-50/80 to-slate-50/50">
        <h3 className="text-base font-bold text-slate-900">Trip List</h3>
        <p className="text-xs text-slate-400 mt-0.5">{data.length} trip{data.length !== 1 ? 's' : ''} total</p>
      </div>

      <div className="w-full overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            {table.getHeaderGroups().map((hg) => (
              <tr key={hg.id} className="bg-gray-50/50 border-b border-gray-100 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                {hg.headers.map((header) => (
                  <th key={header.id} className={`py-3 px-4 ${header.id === 'actions' ? 'text-right' : ''}`}>
                    {flexRender(header.column.columnDef.header, header.getContext())}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody className="divide-y divide-gray-50 text-xs text-slate-700">
            {table.getRowModel().rows.length > 0 ? (
              table.getRowModel().rows.map((row, idx) => (
                <tr
                  key={row.id}
                  onClick={() => onSelectTrip(row.original)}
                  className={cn(
                    'hover:bg-blue-50/30 transition-all group cursor-pointer',
                    row.original.id === selectedTripId
                      ? 'bg-blue-50/60 ring-1 ring-inset ring-blue-200'
                      : idx % 2 === 0 ? 'bg-white' : 'bg-gray-50/30'
                  )}
                >
                  {row.getVisibleCells().map((cell) => (
                    <td
                      key={cell.id}
                      className={`py-3.5 px-4 whitespace-nowrap ${cell.column.id === 'actions' ? 'text-right' : ''}`}
                    >
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  ))}
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={table.getAllColumns().length} className="py-16 text-center">
                  <div className="flex flex-col items-center gap-3">
                    <div className="flex items-center justify-center size-12 rounded-2xl bg-gray-100">
                      <CircleAlert className="size-6 text-gray-300" />
                    </div>
                    <div>
                      <p className="font-semibold text-slate-600 text-sm">No trips found</p>
                      <p className="text-xs text-slate-400 mt-0.5">Create a new trip to get started</p>
                    </div>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};