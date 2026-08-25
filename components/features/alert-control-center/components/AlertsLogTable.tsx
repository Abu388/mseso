'use client';

import { useState, Fragment } from 'react';
import dynamic from 'next/dynamic';
import {
  useReactTable,
  getCoreRowModel,
  getExpandedRowModel,
  flexRender,
  type ColumnDef,
  type ExpandedState
} from '@tanstack/react-table';
import { useAlertsLog } from '@/hooks/queries/useAlertsLog';
import { useDeleteAlert } from '@/hooks/mutations/useDeleteAlert';
import { useRevokeAlert } from '@/hooks/mutations/useRevokeAlert';
import type { AlertLogItem } from '@/types/alerts-log';
import {
  ChevronRight, ChevronDown, Trash2, Pencil, Ban, Loader2, ListChecks,
  Radio, CheckCircle2, AlertTriangle, MapPin, Users, MessageSquare,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { ConfirmDeleteModal } from './ConfirmDeleteModal';
import { RevokeConfirmModal } from './RevokeConfirmModal';
import { EditAlertModal } from './EditAlertModal';

const AlertMapPreview = dynamic(
  () => import('./AlertMapPreview').then((mod) => mod.AlertMapPreview),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-full bg-gray-100 rounded-2xl flex items-center justify-center">
        <span className="text-[10px] text-slate-400">Loading map...</span>
      </div>
    ),
  }
);

const OPTION_COLORS = [
  { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200', dot: 'bg-emerald-400', bar: 'bg-emerald-400' },
  { bg: 'bg-red-50', text: 'text-red-700', border: 'border-red-200', dot: 'bg-red-400', bar: 'bg-red-400' },
  { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200', dot: 'bg-amber-400', bar: 'bg-amber-400' },
  { bg: 'bg-sky-50', text: 'text-sky-700', border: 'border-sky-200', dot: 'bg-sky-400', bar: 'bg-sky-400' },
];

export const AlertsLogTable = () => {
  const { data: alerts = [], isLoading } = useAlertsLog();
  const [expanded, setExpanded] = useState<ExpandedState>({});

  const [deleteTarget, setDeleteTarget] = useState<AlertLogItem | null>(null);
  const [revokeTarget, setRevokeTarget] = useState<AlertLogItem | null>(null);
  const [editTarget, setEditTarget] = useState<AlertLogItem | null>(null);

  const deleteMutation = useDeleteAlert(() => setDeleteTarget(null));
  const revokeMutation = useRevokeAlert(() => setRevokeTarget(null));

  const columns: ColumnDef<AlertLogItem>[] = [
    {
      id: 'expander',
      header: () => null,
      size: 40,
      cell: ({ row }) => (
        <span className="text-slate-500 flex items-center justify-center">
          {row.getIsExpanded() ? (
            <ChevronDown className="size-4 text-slate-700" />
          ) : (
            <ChevronRight className="size-4 text-slate-400" />
          )}
        </span>
      )
    },
    {
      accessorKey: 'staffName',
      header: 'STAFF',
      cell: (info) => (
        <span className="text-xs font-semibold text-slate-700">{info.getValue<string>()}</span>
      )
    },
    {
      accessorKey: 'popupTitle',
      header: 'POPUP TITLE',
      cell: (info) => (
        <span className="text-xs font-bold text-slate-900">{info.getValue<string>()}</span>
      )
    },
    {
      accessorKey: 'dateSent',
      header: 'DATE SENT',
      cell: (info) => (
        <span className="text-xs text-slate-500">{info.getValue<string>()}</span>
      )
    },
    {
      accessorKey: 'status',
      header: 'STATUS',
      cell: (info) => {
        const status = info.getValue<string>();
        return (
          <span
            className={cn(
              'px-3 py-0.5 rounded-full text-[11px] font-bold inline-block',
              status === 'Active'
                ? 'bg-emerald-100 text-emerald-700 ring-1 ring-emerald-200'
                : status === 'Delivered'
                ? 'bg-sky-100 text-sky-700 ring-1 ring-sky-200'
                : status === 'Revoked'
                ? 'bg-red-100 text-red-700 ring-1 ring-red-200'
                : status === 'Failed'
                ? 'bg-amber-100 text-amber-700 ring-1 ring-amber-200'
                : 'bg-slate-100 text-slate-600 ring-1 ring-slate-200'
            )}
          >
            {status}
          </span>
        );
      }
    },
    {
      id: 'responses',
      header: 'RESPONSES',
      cell: ({ row }) => {
        const item = row.original;
        const responses = item.responses || [];
        const questions = item.pollingQuestions || [];

        if (item.mode === 'Standard' || questions.length === 0) {
          return (
            <span className="text-[11px] text-slate-400 italic">N/A</span>
          );
        }

        const totalQuestions = questions.length;
        const respondedStaff = new Set(responses.map(r => r.staffId)).size;
        const totalOptions = questions.reduce((acc, q) => acc + q.options.length, 0);

        return (
          <div className="space-y-1.5 min-w-[140px]">
            <div className="flex items-center gap-1.5">
              <Users className="size-3 text-indigo-500" />
              <span className="text-[11px] font-bold text-slate-700">
                {respondedStaff} responded
              </span>
            </div>
            <div className="w-full bg-gray-100 rounded-full h-1.5">
              <div
                className="bg-indigo-400 h-1.5 rounded-full transition-all"
                style={{ width: `${Math.min((respondedStaff / 10) * 100, 100)}%` }}
              />
            </div>
            <span className="text-[10px] text-slate-400">
              {totalQuestions} question{totalQuestions > 1 ? 's' : ''} · {responses.length} answer{responses.length !== 1 ? 's' : ''}
            </span>
          </div>
        );
      }
    },
    {
      accessorKey: 'priority',
      header: 'PRIORITY',
      cell: (info) => {
        const priority = info.getValue<string>();
        return (
          <span
            className={cn(
              'px-3 py-0.5 rounded-full text-[11px] font-bold inline-block',
              priority === 'Critical'
                ? 'bg-red-500 text-white'
                : priority === 'Minor'
                ? 'bg-emerald-500 text-white'
                : priority === 'Average'
                ? 'bg-sky-500 text-white'
                : 'bg-amber-400 text-slate-900'
            )}
          >
            {priority}
          </span>
        );
      }
    },
    {
      id: 'actions',
      header: 'ACTIONS',
      cell: ({ row }) => (
        <div
          className="flex items-center justify-end gap-2.5 text-slate-400"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            className="hover:text-red-600 transition-colors"
            title="Delete Alert"
            onClick={() => setDeleteTarget(row.original)}
          >
            <Trash2 className="size-4" />
          </button>
          <button
            type="button"
            className="hover:text-slate-900 transition-colors"
            title="Edit Alert"
            onClick={() => setEditTarget(row.original)}
          >
            <Pencil className="size-4" />
          </button>
          <button
            type="button"
            className="hover:text-slate-900 transition-colors"
            title="Revoke Alert"
            onClick={() => setRevokeTarget(row.original)}
          >
            <Ban className="size-4" />
          </button>
        </div>
      )
    }
  ];

  const table = useReactTable({
    data: alerts,
    columns,
    state: { expanded },
    onExpandedChange: setExpanded,
    getCoreRowModel: getCoreRowModel(),
    getExpandedRowModel: getExpandedRowModel()
  });

  if (isLoading) {
    return (
      <div className="bg-white border border-gray-100 rounded-2xl shadow-sm p-8 flex items-center justify-center gap-2 text-slate-400">
        <Loader2 className="size-5 animate-spin text-red-500" />
        <span className="text-xs font-medium">Loading alerts log...</span>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div>
        <div className="flex items-center gap-2">
          <ListChecks className="size-4 text-red-500" />
          <h2 className="text-lg font-bold text-slate-900">Alerts Log</h2>
        </div>
        <p className="text-xs text-slate-400 mt-0.5 ml-6">Track sent alerts, responses and statuses</p>
      </div>

      <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              {table.getHeaderGroups().map((headerGroup) => (
                <tr
                  key={headerGroup.id}
                  className="bg-gray-50/70 border-b border-gray-100 text-[11px] font-bold text-slate-500 uppercase tracking-wider"
                >
                  {headerGroup.headers.map((header) => (
                    <th
                      key={header.id}
                      className={cn(
                        'py-3.5 px-4',
                        header.id === 'actions' && 'text-right'
                      )}
                    >
                      {header.isPlaceholder
                        ? null
                        : flexRender(header.column.columnDef.header, header.getContext())}
                    </th>
                  ))}
                </tr>
              ))}
            </thead>
            <tbody className="divide-y divide-gray-100">
              {table.getRowModel().rows.length > 0 ? (
                table.getRowModel().rows.map((row) => (
                  <Fragment key={row.id}>
                    <tr
                      onClick={() => row.toggleExpanded()}
                      className={cn(
                        'cursor-pointer transition-colors',
                        row.getIsExpanded() ? 'bg-slate-50/70' : 'hover:bg-slate-50/50'
                      )}
                    >
                      {row.getVisibleCells().map((cell) => (
                        <td
                          key={cell.id}
                          className={cn(
                            'py-3.5 px-4 whitespace-nowrap',
                            cell.column.id === 'actions' && 'text-right'
                          )}
                        >
                          {flexRender(cell.column.columnDef.cell, cell.getContext())}
                        </td>
                      ))}
                    </tr>

                    {row.getIsExpanded() && (
                      <tr className="bg-slate-50/40">
                        <td colSpan={columns.length} className="py-4 px-6">
                          <div className="space-y-4">
                            {/* Incident Details + Map */}
                            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                              <div className="lg:col-span-7 space-y-3 text-xs">
                                <div className="flex items-center gap-2 mb-1">
                                  <AlertTriangle className="size-3.5 text-red-500" />
                                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Incident Details</span>
                                </div>
                                <div>
                                  <h4 className="font-bold text-slate-900 text-xs">
                                    {row.original.details.incidentTitle}
                                  </h4>
                                  <p className="text-slate-500 text-[11px] mt-0.5">
                                    {row.original.details.incidentBody}
                                  </p>
                                  <p className="text-[10px] text-slate-400 mt-1">
                                    {row.original.details.timestamp}
                                  </p>
                                </div>

                                <div className="flex items-center gap-2 mb-1 mt-3">
                                  <CheckCircle2 className="size-3.5 text-emerald-500" />
                                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Recommendation</span>
                                </div>
                                <div>
                                  <h4 className="font-bold text-slate-900 text-xs">
                                    {row.original.details.recommendationTitle}
                                  </h4>
                                  <p className="text-slate-500 text-[11px] mt-0.5">
                                    {row.original.details.recommendationBody}
                                  </p>
                                </div>

                                <div className="flex items-center gap-2 mb-1 mt-3">
                                  <MessageSquare className="size-3.5 text-sky-500" />
                                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Summary</span>
                                </div>
                                <div>
                                  <h4 className="font-bold text-slate-900 text-xs">
                                    {row.original.details.summaryTitle}
                                  </h4>
                                  <p className="text-slate-500 text-[11px] mt-0.5">
                                    {row.original.details.summaryBody}
                                  </p>
                                </div>
                              </div>

                              <div className="lg:col-span-5 flex justify-end">
                                <div className="w-full max-w-[340px] h-36 rounded-2xl border border-slate-300/60 overflow-hidden shadow-xs">
                                  <AlertMapPreview
                                    latitude={row.original.details.latitude}
                                    longitude={row.original.details.longitude}
                                    incidentTitle={row.original.details.incidentTitle}
                                    incidentBody={row.original.details.incidentBody}
                                    timestamp={row.original.details.timestamp}
                                    priority={row.original.priority}
                                    status={row.original.status}
                                  />
                                </div>
                              </div>
                            </div>

                            {/* Polling Questions & Responses */}
                            {row.original.pollingQuestions && row.original.pollingQuestions.length > 0 && (
                              <div className="border border-indigo-200/60 rounded-xl overflow-hidden">
                                <div className="bg-indigo-50/50 px-4 py-2.5 flex items-center gap-2 border-b border-indigo-100/60">
                                  <Radio className="size-3.5 text-indigo-600" />
                                  <span className="text-[11px] font-bold text-slate-700">Polling Responses</span>
                                  <span className="text-[10px] text-slate-400 ml-auto">
                                    {(row.original.responses || []).length} total answers
                                  </span>
                                </div>
                                <div className="p-4 space-y-4 bg-white">
                                  {row.original.pollingQuestions.map((q) => {
                                    const qResponses = (row.original.responses || []).filter(r => r.questionId === q.id);
                                    const totalForQ = qResponses.length;

                                    return (
                                      <div key={q.id} className="space-y-2.5">
                                        <p className="text-xs font-bold text-slate-800 flex items-center gap-2">
                                          <span className="flex items-center justify-center size-5 rounded-full bg-indigo-100 text-indigo-700 text-[10px] font-bold">
                                            Q
                                          </span>
                                          {q.questionText}
                                        </p>
                                        <div className="space-y-1.5 pl-7">
                                          {q.options.map((opt, oIdx) => {
                                            const color = OPTION_COLORS[oIdx % OPTION_COLORS.length];
                                            const count = qResponses.filter(r => r.selectedOption === opt.value).length;
                                            const pct = totalForQ > 0 ? Math.round((count / totalForQ) * 100) : 0;
                                            const respondents = qResponses
                                              .filter(r => r.selectedOption === opt.value)
                                              .map(r => `${r.staffName} (${r.respondedAt})`);

                                            return (
                                              <div key={opt.value} className="space-y-1">
                                                <div className="flex items-center gap-2">
                                                  <span className={cn('size-2 rounded-full shrink-0', color.dot)} />
                                                  <span className="text-[11px] font-semibold text-slate-700 flex-1">
                                                    {opt.label}
                                                  </span>
                                                  <span className="text-[11px] font-bold text-slate-600">
                                                    {count}
                                                  </span>
                                                  <span className="text-[10px] text-slate-400 w-10 text-right">
                                                    {pct}%
                                                  </span>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                  <div className="flex-1 bg-gray-100 rounded-full h-1.5">
                                                    <div
                                                      className={cn('h-1.5 rounded-full transition-all', color.bar)}
                                                      style={{ width: `${pct}%` }}
                                                    />
                                                  </div>
                                                </div>
                                                {respondents.length > 0 && (
                                                  <p className="text-[10px] text-slate-400 pl-4">
                                                    {respondents.join(', ')}
                                                  </p>
                                                )}
                                              </div>
                                            );
                                          })}
                                        </div>
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>
                            )}
                          </div>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={columns.length}
                    className="py-8 text-center text-slate-400 text-xs"
                  >
                    No alerts found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <ConfirmDeleteModal
        isOpen={deleteTarget !== null}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteMutation.mutate(deleteTarget.id);
        }}
        alertId={deleteTarget?.id ?? ''}
        isPending={deleteMutation.isPending}
      />

      <RevokeConfirmModal
        isOpen={revokeTarget !== null}
        onClose={() => setRevokeTarget(null)}
        onConfirm={() => {
          if (revokeTarget) revokeMutation.mutate(revokeTarget.id);
        }}
        alertId={revokeTarget?.id ?? ''}
        popupTitle={revokeTarget?.popupTitle ?? ''}
        isPending={revokeMutation.isPending}
      />

      <EditAlertModal
        isOpen={editTarget !== null}
        onClose={() => setEditTarget(null)}
        alert={editTarget}
      />
    </div>
  );
};
