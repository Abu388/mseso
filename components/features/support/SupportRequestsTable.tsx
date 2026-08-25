'use client';

import React, { useState, useMemo } from 'react';
import {
  useReactTable,
  getCoreRowModel,
  getFilteredRowModel,
  flexRender,
  ColumnDef
} from '@tanstack/react-table';
import { SupportTicket, SupportStatus, SupportCategory, SupportPriority, TicketMessage } from '@/types/support';
import {
  Search,
  Calendar,
  SlidersHorizontal,
  ChevronDown,
  MoreHorizontal,
  X,
  UserCheck,
  Clock,
  Send,
  CheckCircle2,
  AlertCircle,
  Tag,
  Mail,
  User,
  Download,
  Trash2,
  Filter
} from 'lucide-react';
import { toast } from 'sonner';

interface Props {
  tickets: SupportTicket[];
}

export default function SupportRequestsTable({ tickets }: Props) {
  const [globalFilter, setGlobalFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [assigneeFilter, setAssigneeFilter] = useState('All');
  const [rowSelection, setRowSelection] = useState({});

  // Date range state filter modal
  const [isDateModalOpen, setIsDateModalOpen] = useState(false);
  const [selectedDateRange, setSelectedDateRange] = useState<'All' | 'Today' | 'This Week' | 'This Month'>('All');

  // Selected ticket for detailed drawer/modal view
  const [selectedTicket, setSelectedTicket] = useState<SupportTicket | null>(null);
  const [replyText, setReplyText] = useState('');
  const [ticketList, setTicketList] = useState<SupportTicket[]>(tickets);

  // Sync ticket list if prop changes
  React.useEffect(() => {
    setTicketList(tickets);
  }, [tickets]);

  const uniqueAssignees = useMemo(() => {
    const assignees = new Set<string>();
    ticketList.forEach((t) => {
      if (t.assignedTo) assignees.add(t.assignedTo);
    });
    return Array.from(assignees);
  }, [ticketList]);

  const filteredData = useMemo(() => {
    return ticketList.filter((t) => {
      const matchStatus = statusFilter === 'All' || t.status === statusFilter;
      const matchCategory = categoryFilter === 'All' || t.category === categoryFilter;
      const matchPriority = priorityFilter === 'All' || t.priority === priorityFilter;
      const matchAssignee = assigneeFilter === 'All' || t.assignedTo === assigneeFilter;
      
      let matchDate = true;
      if (selectedDateRange === 'Today') {
        matchDate = t.dateFormatted.toLowerCase().includes('today') || t.dateFormatted.toLowerCase().includes('just now');
      } else if (selectedDateRange === 'This Week') {
        matchDate = t.dateFormatted.toLowerCase().includes('today') || t.dateFormatted.toLowerCase().includes('yesterday') || t.dateFormatted.toLowerCase().includes('mar');
      }

      return matchStatus && matchCategory && matchPriority && matchAssignee && matchDate;
    });
  }, [ticketList, statusFilter, categoryFilter, priorityFilter, assigneeFilter, selectedDateRange]);

  const handleStatusChange = (ticketId: string, newStatus: SupportStatus) => {
    setTicketList((prev) =>
      prev.map((t) => (t.id === ticketId ? { ...t, status: newStatus } : t))
    );
    if (selectedTicket && selectedTicket.id === ticketId) {
      setSelectedTicket((prev) => (prev ? { ...prev, status: newStatus } : null));
    }
    toast.success(`Ticket status updated to ${newStatus}`);
  };

  const handleSendReply = () => {
    if (!selectedTicket || !replyText.trim()) return;

    const newMsg: TicketMessage = {
      id: `msg-${Date.now()}`,
      senderName: 'You (Support Lead)',
      senderRole: 'agent',
      timestamp: 'Just now',
      content: replyText.trim()
    };

    const updatedMessages = [...(selectedTicket.messages || []), newMsg];

    setTicketList((prev) =>
      prev.map((t) =>
        t.id === selectedTicket.id
          ? { ...t, status: 'In progress', messages: updatedMessages }
          : t
      )
    );

    setSelectedTicket((prev) =>
      prev ? { ...prev, status: 'In progress', messages: updatedMessages } : null
    );

    toast.success('Reply sent to customer and status updated to In Progress!');
    setReplyText('');
  };

  // Bulk actions
  const selectedRowIndexes = Object.keys(rowSelection).map(Number);
  const selectedTickets = selectedRowIndexes.map((idx) => filteredData[idx]).filter(Boolean);

  const handleBulkStatusChange = (newStatus: SupportStatus) => {
    const selectedIds = new Set(selectedTickets.map((t) => t.id));
    setTicketList((prev) =>
      prev.map((t) => (selectedIds.has(t.id) ? { ...t, status: newStatus } : t))
    );
    setRowSelection({});
    toast.success(`Updated ${selectedIds.size} tickets to ${newStatus}`);
  };

  const handleBulkExport = () => {
    const headers = ['Code', 'Title', 'Requester', 'Email', 'Category', 'Priority', 'Status', 'Assigned To', 'Date'];
    const csvRows = selectedTickets.map((t) => [
      t.ticketCode,
      `"${t.title.replace(/"/g, '""')}"`,
      `"${t.requesterName}"`,
      t.requesterEmail,
      t.category,
      t.priority || 'Medium',
      t.status,
      t.assignedTo,
      t.dateFormatted
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...csvRows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `support_tickets_export_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success(`Exported ${selectedTickets.length} tickets to CSV`);
  };

  const columns = useMemo<ColumnDef<SupportTicket>[]>(
    () => [
      {
        id: 'select',
        header: ({ table }) => (
          <input
            type="checkbox"
            checked={table.getIsAllRowsSelected()}
            onChange={table.getToggleAllRowsSelectedHandler()}
            className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 size-3.5 cursor-pointer"
          />
        ),
        cell: ({ row }) => (
          <input
            type="checkbox"
            checked={row.getIsSelected()}
            onChange={row.getToggleSelectedHandler()}
            onClick={(e) => e.stopPropagation()}
            className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 size-3.5 cursor-pointer"
          />
        )
      },
      {
        accessorKey: 'title',
        header: 'REQUEST',
        cell: ({ row }) => (
          <div className="space-y-0.5 max-w-[240px]">
            <p className="text-xs font-bold text-slate-900 leading-snug group-hover:text-indigo-600 transition-colors">
              {row.original.title}
            </p>
            <div className="flex items-center gap-2">
              <span className="text-[10px] text-slate-400 font-mono font-medium">
                {row.original.ticketCode}
              </span>
              {row.original.priority && (
                <span className={`text-[9px] font-extrabold px-1.5 py-0.2 rounded ${
                  row.original.priority === 'High'
                    ? 'bg-rose-100 text-rose-700'
                    : row.original.priority === 'Medium'
                    ? 'bg-amber-100 text-amber-800'
                    : 'bg-slate-100 text-slate-600'
                }`}>
                  {row.original.priority}
                </span>
              )}
            </div>
          </div>
        )
      },
      {
        accessorKey: 'requesterName',
        header: 'REQUESTER',
        cell: ({ row }) => (
          <div className="flex items-center gap-2.5">
            <div className="size-7 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-700 font-bold text-[10px] flex items-center justify-center shrink-0 shadow-2xs">
              {row.original.requesterInitials}
            </div>
            <div className="space-y-0.5">
              <p className="text-xs font-semibold text-slate-800 leading-tight">
                {row.original.requesterName}
              </p>
              <p className="text-[10px] text-slate-400 font-medium">
                {row.original.requesterEmail}
              </p>
            </div>
          </div>
        )
      },
      {
        accessorKey: 'category',
        header: 'CATEGORY',
        cell: (info) => (
          <span className="inline-flex items-center gap-1 text-xs text-slate-600 font-medium bg-slate-100/70 px-2 py-0.5 rounded-md border border-slate-200/50">
            {info.getValue<string>()}
          </span>
        )
      },
      {
        accessorKey: 'status',
        header: 'STATUS',
        cell: (info) => {
          const status = info.getValue<SupportStatus>();
          const styles = {
            Open: 'bg-slate-100 text-slate-700 border-slate-200',
            'In progress': 'bg-purple-50 text-purple-700 border-purple-200/60',
            Pending: 'bg-amber-50 text-amber-700 border-amber-200/60',
            Resolved: 'bg-emerald-50 text-emerald-700 border-emerald-200/60'
          }[status];
          return (
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-semibold border ${styles}`}>
              {status}
            </span>
          );
        }
      },
      {
        accessorKey: 'assignedTo',
        header: 'ASSIGNED TO',
        cell: (info) => (
          <span className="text-xs text-slate-600 font-medium">
            {info.getValue<string>()}
          </span>
        )
      },
      {
        accessorKey: 'dateFormatted',
        header: 'DATE',
        cell: (info) => (
          <span className="text-[11px] text-slate-400 font-medium">
            {info.getValue<string>()}
          </span>
        )
      },
      {
        id: 'actions',
        header: '',
        cell: ({ row }) => (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setSelectedTicket(row.original);
            }}
            className="text-slate-400 hover:text-slate-700 p-1.5 rounded-lg hover:bg-slate-100 transition-colors"
            title="View details"
          >
            <MoreHorizontal className="size-4"/>
          </button>
        )
      }
    ],
    []
  );

  const table = useReactTable({
    data: filteredData,
    columns,
    state: { globalFilter, rowSelection },
    onGlobalFilterChange: setGlobalFilter,
    onRowSelectionChange: setRowSelection,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel()
  });

  return (
    <>
      <div className="bg-white border border-slate-200/80 rounded-3xl p-6 shadow-sm space-y-5">
        {/* Table Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900 tracking-tight">Support requests</h2>
            <p className="text-xs text-slate-500 mt-0.5">Stay on top of conversations and keep your team moving.</p>
          </div>
          <span className="text-[11px] font-semibold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-full border border-slate-200/60">
            {filteredData.length} active
          </span>
        </div>

        {/* Filter Toolbar */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2.5">
          {/* Search Input with Search Icon */}
          <div className="lg:col-span-2 relative">
            <Search className="size-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={globalFilter ?? ''}
              onChange={(e) => setGlobalFilter(e.target.value)}
              placeholder="Search requests..."
              className="w-full bg-slate-50/70 border border-slate-200 rounded-xl py-2 pl-9 pr-3 text-xs text-slate-900 placeholder:text-slate-500 placeholder:opacity-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
            />
          </div>

          {/* Status Dropdown */}
          <div className="relative">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full appearance-none bg-slate-50/70 border border-slate-200 rounded-xl py-2 pl-3 pr-7 text-xs font-medium text-slate-700 cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
            >
              <option value="All">Status: All</option>
              <option value="Open">Open</option>
              <option value="In progress">In progress</option>
              <option value="Pending">Pending</option>
              <option value="Resolved">Resolved</option>
            </select>
            <ChevronDown className="size-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none"/>
          </div>

          {/* Category Dropdown */}
          <div className="relative">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full appearance-none bg-slate-50/70 border border-slate-200 rounded-xl py-2 pl-3 pr-7 text-xs font-medium text-slate-700 cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
            >
              <option value="All">Category: All</option>
              <option value="Account & Access">Account & Access</option>
              <option value="Technical Issue">Technical Issue</option>
              <option value="General Inquiry">General Inquiry</option>
              <option value="Maintenance">Maintenance</option>
              <option value="Safety Concern">Safety Concern</option>
            </select>
            <ChevronDown className="size-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none"/>
          </div>

          {/* Priority Dropdown */}
          <div className="relative">
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="w-full appearance-none bg-slate-50/70 border border-slate-200 rounded-xl py-2 pl-3 pr-7 text-xs font-medium text-slate-700 cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
            >
              <option value="All">Priority: All</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
            <ChevronDown className="size-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none"/>
          </div>

          {/* Assignee Dropdown */}
          <div className="relative">
            <select
              value={assigneeFilter}
              onChange={(e) => setAssigneeFilter(e.target.value)}
              className="w-full appearance-none bg-slate-50/70 border border-slate-200 rounded-xl py-2 pl-3 pr-7 text-xs font-medium text-slate-700 cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
            >
              <option value="All">Assignee: All</option>
              {uniqueAssignees.map((assignee) => (
                <option key={assignee} value={assignee}>
                  {assignee}
                </option>
              ))}
            </select>
            <ChevronDown className="size-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none"/>
          </div>
        </div>

        {/* Filter Row 2 Action Buttons & Bulk Actions Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsDateModalOpen(true)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all shadow-2xs cursor-pointer ${
                selectedDateRange !== 'All'
                  ? 'bg-indigo-50 border border-indigo-200 text-indigo-900'
                  : 'bg-white border border-slate-200/90 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Calendar className="size-3.5 text-slate-500"/>
              <span>Date Range: {selectedDateRange}</span>
            </button>

            {(statusFilter !== 'All' || categoryFilter !== 'All' || priorityFilter !== 'All' || assigneeFilter !== 'All' || selectedDateRange !== 'All' || globalFilter) && (
              <button
                type="button"
                onClick={() => {
                  setStatusFilter('All');
                  setCategoryFilter('All');
                  setPriorityFilter('All');
                  setAssigneeFilter('All');
                  setSelectedDateRange('All');
                  setGlobalFilter('');
                  toast.info('Reset all filters');
                }}
                className="text-xs font-semibold text-rose-600 hover:underline cursor-pointer ml-1"
              >
                Clear filters
              </button>
            )}
          </div>

          {/* Bulk Selection Bar */}
          {selectedTickets.length > 0 && (
            <div className="flex items-center gap-2 bg-indigo-50 border border-indigo-100 px-3 py-1 rounded-xl text-xs">
              <span className="font-bold text-indigo-950">{selectedTickets.length} selected</span>
              <button
                type="button"
                onClick={() => handleBulkStatusChange('Resolved')}
                className="px-2 py-0.5 bg-emerald-600 text-white font-semibold rounded hover:bg-emerald-700"
              >
                Mark Resolved
              </button>
              <button
                type="button"
                onClick={() => handleBulkStatusChange('In progress')}
                className="px-2 py-0.5 bg-purple-600 text-white font-semibold rounded hover:bg-purple-700"
              >
                In Progress
              </button>
              <button
                type="button"
                onClick={handleBulkExport}
                className="px-2 py-0.5 bg-slate-900 text-white font-semibold rounded hover:bg-slate-800 flex items-center gap-1"
              >
                <Download className="size-3" />
                Export
              </button>
            </div>
          )}
        </div>

        {/* Table */}
        <div className="overflow-x-auto rounded-xl border border-slate-100">
          <table className="w-full text-left border-collapse">
            <thead>
              {table.getHeaderGroups().map((headerGroup) => (
                <tr key={headerGroup.id} className="bg-slate-50/80 border-b border-slate-200/70 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  {headerGroup.headers.map((header) => (
                    <th key={header.id} className="py-3 px-3.5">
                      {header.isPlaceholder
                        ? null
                        : flexRender(header.column.columnDef.header, header.getContext())}
                    </th>
                  ))}
                </tr>
              ))}
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {table.getRowModel().rows.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400 text-xs">
                    No requests match your current filters.
                  </td>
                </tr>
              ) : (
                table.getRowModel().rows.map((row) => (
                  <tr
                    key={row.id}
                    onClick={() => setSelectedTicket(row.original)}
                    className="group hover:bg-slate-50/80 transition-colors cursor-pointer"
                  >
                    {row.getVisibleCells().map((cell) => (
                      <td key={cell.id} className="py-3.5 px-3.5 whitespace-nowrap">
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </td>
                    ))}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Table Footer */}
        <div className="flex items-center justify-between pt-2 text-xs font-medium text-slate-500">
          <span>Showing {table.getRowModel().rows.length} of {ticketList.length} requests</span>
          <button
            type="button"
            onClick={() => {
              setStatusFilter('All');
              setCategoryFilter('All');
              setPriorityFilter('All');
              setAssigneeFilter('All');
              setSelectedDateRange('All');
              setGlobalFilter('');
            }}
            className="text-indigo-900 font-bold hover:text-indigo-700 hover:underline cursor-pointer transition-colors"
          >
            View all requests ↗
          </button>
        </div>
      </div>

      {/* Date Range Modal */}
      {isDateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4 animate-fade-in">
          <div className="w-full max-w-sm bg-white rounded-3xl shadow-2xl border border-slate-100 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">Select Date Range</h3>
              <button
                type="button"
                onClick={() => setIsDateModalOpen(false)}
                className="text-slate-400 hover:text-slate-700 p-1 rounded-lg hover:bg-slate-100"
              >
                <X className="size-5" />
              </button>
            </div>

            <div className="space-y-2 text-xs">
              {(['All', 'Today', 'This Week', 'This Month'] as const).map((range) => (
                <button
                  key={range}
                  type="button"
                  onClick={() => {
                    setSelectedDateRange(range);
                    setIsDateModalOpen(false);
                    toast.info(`Filtered by date range: ${range}`);
                  }}
                  className={`w-full text-left px-4 py-2.5 rounded-xl font-bold transition-all ${
                    selectedDateRange === range
                      ? 'bg-indigo-900 text-white'
                      : 'bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {range}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Ticket Detail Drawer Modal */}
      {selectedTicket && (
        <div className="fixed inset-0 z-50 flex items-center justify-end bg-slate-900/40 backdrop-blur-xs p-4 sm:p-6 animate-fade-in">
          <div className="w-full max-w-xl bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden flex flex-col max-h-[90vh]">
            {/* Modal Header */}
            <div className="p-6 bg-slate-900 text-white flex items-start justify-between">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-mono bg-white/10 text-white/80 px-2 py-0.5 rounded font-medium">
                    {selectedTicket.ticketCode}
                  </span>
                  <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-200 border border-indigo-400/20">
                    {selectedTicket.category}
                  </span>
                  {selectedTicket.priority && (
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-200 border border-amber-400/20">
                      {selectedTicket.priority} Priority
                    </span>
                  )}
                </div>
                <h3 className="text-lg font-bold text-white leading-snug">
                  {selectedTicket.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedTicket(null)}
                className="text-white/60 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors"
              >
                <X className="size-5" />
              </button>
            </div>

            {/* Modal Content Body */}
            <div className="p-6 space-y-6 overflow-y-auto flex-1 text-xs">
              {/* Requester & Status Row */}
              <div className="grid grid-cols-2 gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200/60">
                <div className="space-y-1">
                  <span className="text-[10px] font-bold uppercase text-slate-400 tracking-wider flex items-center gap-1">
                    <User className="size-3" /> Requester
                  </span>
                  <p className="font-bold text-slate-900">{selectedTicket.requesterName}</p>
                  <p className="text-[11px] text-slate-500">{selectedTicket.requesterEmail}</p>
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] font-bold uppercase text-slate-400 tracking-wider flex items-center gap-1">
                    <UserCheck className="size-3" /> Assigned To
                  </span>
                  <p className="font-bold text-slate-900">{selectedTicket.assignedTo}</p>
                  <p className="text-[11px] text-slate-500">{selectedTicket.dateFormatted}</p>
                </div>
              </div>

              {/* Status Selector */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                  <Tag className="size-3.5 text-slate-400" /> Update Ticket Status
                </label>
                <div className="flex flex-wrap gap-2">
                  {(['Open', 'In progress', 'Pending', 'Resolved'] as SupportStatus[]).map((status) => {
                    const isCurrent = selectedTicket.status === status;
                    return (
                      <button
                        key={status}
                        type="button"
                        onClick={() => handleStatusChange(selectedTicket.id, status)}
                        className={`px-3 py-1.5 rounded-xl font-semibold text-xs border transition-all cursor-pointer ${
                          isCurrent
                            ? 'bg-indigo-900 text-white border-indigo-900 shadow-xs'
                            : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        {status}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Conversation Log Thread */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <Clock className="size-3.5 text-slate-400" /> Conversation History
                </h4>
                
                {selectedTicket.messages && selectedTicket.messages.length > 0 ? (
                  <div className="space-y-2.5">
                    {selectedTicket.messages.map((msg) => (
                      <div
                        key={msg.id}
                        className={`p-3.5 rounded-2xl border space-y-1 ${
                          msg.senderRole === 'agent'
                            ? 'bg-indigo-50/60 border-indigo-100 ml-4'
                            : 'bg-slate-50 border-slate-200/60 mr-4'
                        }`}
                      >
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="font-bold text-slate-800 flex items-center gap-1">
                            {msg.senderName}
                            {msg.senderRole === 'agent' && (
                              <span className="text-[9px] bg-indigo-200 text-indigo-900 font-extrabold px-1.5 py-0.2 rounded">Agent</span>
                            )}
                          </span>
                          <span className="text-slate-400">{msg.timestamp}</span>
                        </div>
                        <p className="text-slate-700 text-xs leading-relaxed">
                          "{msg.content}"
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/60 space-y-1">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-bold text-slate-800">{selectedTicket.requesterName}</span>
                      <span className="text-slate-400">{selectedTicket.dateFormatted}</span>
                    </div>
                    <p className="text-slate-600 text-xs leading-relaxed">
                      "{selectedTicket.description || 'Hi, I encountered an issue where I cannot complete this operation. Could you please check my permissions or assist with troubleshooting?'}"
                    </p>
                  </div>
                )}
              </div>

              {/* Quick Reply Form */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <Mail className="size-3.5 text-slate-400" /> Send Response
                </label>
                <textarea
                  rows={3}
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Write a message to the user..."
                  className="w-full p-3 rounded-2xl border border-slate-200 text-xs text-slate-900 placeholder:text-slate-500 placeholder:opacity-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                />
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setSelectedTicket(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={handleSendReply}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#1E254B] hover:bg-[#161B37] text-white text-xs font-bold rounded-xl transition-all shadow-xs cursor-pointer"
              >
                <Send className="size-3.5" />
                Reply & Update
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

