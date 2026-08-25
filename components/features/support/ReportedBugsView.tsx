'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { useReportedBugs, useAddReportedBug } from '@/hooks/queries/useReportedBugs';
import {
  ReportedBugItem,
  BugSeverity,
  BugStatus,
  BugAttachment,
  BugInternalNote
} from '@/types/bugs';
import {
  ArrowLeft,
  Plus,
  FileText,
  ArrowUpRight,
  Wrench,
  Loader2,
  X,
  CheckCircle2,
  AlertCircle,
  Search,
  ChevronDown,
  Paperclip,
  MessageSquare,
  UserCheck,
  Send,
  Download,
  Upload,
  User,
  Clock,
  Tag,
  ShieldAlert,
  Check,
  Trash2
} from 'lucide-react';
import { toast } from 'sonner';

export default function ReportedBugsView() {
  const { data: initialBugs = [], isLoading } = useReportedBugs();
  const addBugMutation = useAddReportedBug();

  const [bugs, setBugs] = useState<ReportedBugItem[]>([]);

  // Filter States
  const [searchQuery, setSearchQuery] = useState('');
  const [severityFilter, setSeverityFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [assigneeFilter, setAssigneeFilter] = useState('All');

  // Add Bug Modal State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newSeverity, setNewSeverity] = useState<BugSeverity>('Medium');
  const [newDescription, setNewDescription] = useState('');

  // Selected Bug Detail / Edit Modal State
  const [selectedBug, setSelectedBug] = useState<ReportedBugItem | null>(null);
  const [activeModalTab, setActiveModalTab] = useState<'overview' | 'attachments' | 'notes'>('overview');
  const [newNoteText, setNewNoteText] = useState('');
  const [newAttachmentName, setNewAttachmentName] = useState('');

  // Sync initial query data
  React.useEffect(() => {
    if (initialBugs.length > 0 && bugs.length === 0) {
      setBugs(initialBugs);
    }
  }, [initialBugs, bugs.length]);

  const triageSteps = [
    { number: '01', title: 'Filter user-submitted bugs by severity and status' },
    { number: '02', title: 'Review attachments and add internal notes' },
    { number: '03', title: 'Assign bugs to technical staff and mark fixes resolved' },
  ];

  // Derived filtered data
  const filteredBugs = useMemo(() => {
    return bugs.filter((b) => {
      const matchSearch =
        b.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        b.bugCode.toLowerCase().includes(searchQuery.toLowerCase());
      const matchSeverity = severityFilter === 'All' || b.severity === severityFilter;
      const matchStatus = statusFilter === 'All' || b.status === statusFilter;
      const matchAssignee = assigneeFilter === 'All' || b.assignedTo === assigneeFilter;
      return matchSearch && matchSeverity && matchStatus && matchAssignee;
    });
  }, [bugs, searchQuery, severityFilter, statusFilter, assigneeFilter]);

  // Handlers
  const handleToggleResolved = (bugId: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    let updatedStatus: BugStatus = 'Resolved';
    setBugs((prev) =>
      prev.map((b) => {
        if (b.id === bugId) {
          const nextStatus: BugStatus = b.status === 'Resolved' ? 'Open' : 'Resolved';
          updatedStatus = nextStatus;
          return { ...b, status: nextStatus };
        }
        return b;
      })
    );
    if (selectedBug && selectedBug.id === bugId) {
      setSelectedBug((prev) =>
        prev ? { ...prev, status: prev.status === 'Resolved' ? 'Open' : 'Resolved' } : null
      );
    }
    toast.success(`Bug status updated to ${updatedStatus}`);
  };

  const handleDeleteBug = (bugId: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setBugs((prev) => prev.filter((b) => b.id !== bugId));
    if (selectedBug?.id === bugId) setSelectedBug(null);
    toast.success('Reported bug deleted from queue');
  };

  const handleExportBugs = () => {
    const headers = ['Bug Code', 'Title', 'Severity', 'Status', 'Assigned To', 'Reporter', 'Submitted Date'];
    const csvRows = filteredBugs.map((b) => [
      b.bugCode,
      `"${b.title.replace(/"/g, '""')}"`,
      b.severity,
      b.status,
      b.assignedTo,
      `"${b.reporterName || 'User'}"`,
      b.submittedDate
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...csvRows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `reported_bugs_export_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success(`Exported ${filteredBugs.length} bug records to CSV`);
  };

  const handleAssigneeChange = (bugId: string, newAssignee: string) => {
    setBugs((prev) =>
      prev.map((b) => (b.id === bugId ? { ...b, assignedTo: newAssignee } : b))
    );
    if (selectedBug && selectedBug.id === bugId) {
      setSelectedBug((prev) => (prev ? { ...prev, assignedTo: newAssignee } : null));
    }
    toast.success(`Assigned bug to ${newAssignee}`);
  };

  const handleStatusChange = (bugId: string, newStatus: BugStatus) => {
    setBugs((prev) =>
      prev.map((b) => (b.id === bugId ? { ...b, status: newStatus } : b))
    );
    if (selectedBug && selectedBug.id === bugId) {
      setSelectedBug((prev) => (prev ? { ...prev, status: newStatus } : null));
    }
    toast.success(`Bug status changed to ${newStatus}`);
  };

  const handleSeverityChange = (bugId: string, newSeverity: BugSeverity) => {
    setBugs((prev) =>
      prev.map((b) => (b.id === bugId ? { ...b, severity: newSeverity } : b))
    );
    if (selectedBug && selectedBug.id === bugId) {
      setSelectedBug((prev) => (prev ? { ...prev, severity: newSeverity } : null));
    }
    toast.success(`Bug severity updated to ${newSeverity}`);
  };

  const handleAddNote = (bugId: string) => {
    if (!newNoteText.trim()) return;
    const noteObj: BugInternalNote = {
      id: `note-${Date.now()}`,
      authorName: 'You (Engineer)',
      createdAt: 'Just now',
      text: newNoteText.trim()
    };

    setBugs((prev) =>
      prev.map((b) => {
        if (b.id === bugId) {
          return { ...b, internalNotes: [...(b.internalNotes || []), noteObj] };
        }
        return b;
      })
    );

    if (selectedBug && selectedBug.id === bugId) {
      setSelectedBug((prev) =>
        prev
          ? { ...prev, internalNotes: [...(prev.internalNotes || []), noteObj] }
          : null
      );
    }
    toast.success('Internal note posted');
    setNewNoteText('');
  };

  const handleAddAttachment = (bugId: string) => {
    if (!newAttachmentName.trim()) return;
    const attObj: BugAttachment = {
      id: `att-${Date.now()}`,
      fileName: newAttachmentName.trim(),
      fileSize: '45 KB',
      fileType: 'application/octet-stream'
    };

    setBugs((prev) =>
      prev.map((b) => {
        if (b.id === bugId) {
          return { ...b, attachments: [...(b.attachments || []), attObj] };
        }
        return b;
      })
    );

    if (selectedBug && selectedBug.id === bugId) {
      setSelectedBug((prev) =>
        prev
          ? { ...prev, attachments: [...(prev.attachments || []), attObj] }
          : null
      );
    }
    toast.success(`Attached file: ${newAttachmentName.trim()}`);
    setNewAttachmentName('');
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    addBugMutation.mutate(
      { title: newTitle.trim(), severity: newSeverity, description: newDescription },
      {
        onSuccess: (created) => {
          setBugs((prev) => [created, ...prev]);
          setNewTitle('');
          setNewDescription('');
          setIsAddModalOpen(false);
          toast.success(`Bug ${created.bugCode} added to queue!`);
        }
      }
    );
  };

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3 text-slate-400">
        <Loader2 className="size-8 animate-spin text-[#0c1938]"/>
        <span className="text-xs font-medium text-slate-600">Loading reported bugs queue...</span>
      </div>
    );
  }

  return (
    <div className="w-full max-w-6xl mx-auto space-y-8 animate-fade-in-up">
      {/* Back Link */}
      <Link 
        className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-slate-900 transition-colors group" 
        href="/support"
      >
        <ArrowLeft className="size-3.5 group-hover:-translate-x-0.5 transition-transform"/>
        <span>Back to overview</span>
      </Link>

      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Reported bugs</h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 leading-relaxed">
            Bugs submitted by users are collected here for your team to triage, assign, and resolve.
          </p>
        </div>
        <div className="size-12 rounded-2xl bg-indigo-50/60 border border-indigo-100 flex items-center justify-center text-slate-700 shrink-0 shadow-2xs">
          <Wrench className="size-6 stroke-[1.75] text-[#0c1938]"/>
        </div>
      </div>

      {/* 3 Step Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {triageSteps.map((step) => (
          <div 
            key={step.number} 
            className="p-6 bg-white rounded-2xl border border-slate-200/80 shadow-xs flex flex-col justify-between h-36 hover:border-slate-300 transition-all"
          >
            <span className="w-8 h-6 rounded-md bg-slate-100/80 text-slate-600 text-[11px] font-bold flex items-center justify-center border border-slate-200/50">
              {step.number}
            </span>
            <p className="font-semibold text-slate-900 text-sm leading-snug">
              {step.title}
            </p>
          </div>
        ))}
      </div>

      {/* Current Queue Section */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-xs space-y-6">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div>
            <h2 className="text-base font-bold text-slate-900 tracking-tight">Current queue</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Items currently managed in this workspace ({filteredBugs.length} items)
            </p>
          </div>
          <div className="flex items-center gap-2 self-start sm:self-auto">
            <button
              type="button"
              onClick={handleExportBugs}
              className="inline-flex items-center gap-1.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold px-3.5 py-2.5 rounded-xl transition-all shadow-2xs cursor-pointer active:scale-98"
            >
              <Download className="size-3.5 text-slate-500"/>
              <span>Export CSV</span>
            </button>
            <button 
              type="button"
              onClick={() => setIsAddModalOpen(true)}
              className="inline-flex items-center gap-1.5 bg-[#0c1938] hover:bg-[#162a5c] text-white text-xs font-semibold px-4 py-2.5 rounded-xl transition-all shadow-xs cursor-pointer active:scale-98"
            >
              <Plus className="size-3.5 stroke-[2.5]"/>
              <span>Add new</span>
            </button>
          </div>
        </div>

        {/* Filter Toolbar (Severity, Status, Assignee, Search) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 bg-slate-50/70 p-3.5 rounded-2xl border border-slate-200/60">
          {/* Search */}
          <div className="relative">
            <Search className="size-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by title or code..."
              className="w-full bg-white border border-slate-200 rounded-xl py-1.5 pl-9 pr-3 text-xs text-slate-900 placeholder:text-slate-500 placeholder:opacity-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 font-medium"
            />
          </div>

          {/* Severity Filter */}
          <div className="relative">
            <select
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value)}
              className="w-full appearance-none bg-white border border-slate-200 rounded-xl py-1.5 pl-3 pr-7 text-xs font-semibold text-slate-700 cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            >
              <option value="All">Severity: All</option>
              <option value="Critical">Critical</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
            <ChevronDown className="size-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none"/>
          </div>

          {/* Status Filter */}
          <div className="relative">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full appearance-none bg-white border border-slate-200 rounded-xl py-1.5 pl-3 pr-7 text-xs font-semibold text-slate-700 cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            >
              <option value="All">Status: All</option>
              <option value="Open">Open</option>
              <option value="In Progress">In Progress</option>
              <option value="Under Review">Under Review</option>
              <option value="Resolved">Resolved</option>
            </select>
            <ChevronDown className="size-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none"/>
          </div>

          {/* Assignee Filter */}
          <div className="relative">
            <select
              value={assigneeFilter}
              onChange={(e) => setAssigneeFilter(e.target.value)}
              className="w-full appearance-none bg-white border border-slate-200 rounded-xl py-1.5 pl-3 pr-7 text-xs font-semibold text-slate-700 cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            >
              <option value="All">Assignee: All</option>
              <option value="Maya Chen">Maya Chen</option>
              <option value="Jordan Lee">Jordan Lee</option>
              <option value="Alex Vance">Alex Vance</option>
              <option value="Unassigned">Unassigned</option>
            </select>
            <ChevronDown className="size-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none"/>
          </div>
        </div>

        {/* Bug Queue Item Rows */}
        <div className="divide-y divide-slate-100">
          {filteredBugs.length === 0 ? (
            <p className="py-12 text-center text-xs text-slate-400 font-medium">
              No reported bugs match your search or filter criteria.
            </p>
          ) : (
            filteredBugs.map((item) => {
              const severityStyles = {
                Critical: 'bg-rose-100 text-rose-800 border-rose-200',
                High: 'bg-orange-100 text-orange-800 border-orange-200',
                Medium: 'bg-amber-100 text-amber-800 border-amber-200',
                Low: 'bg-slate-100 text-slate-700 border-slate-200'
              }[item.severity || 'Medium'];

              const statusStyles = {
                Open: 'bg-blue-50 text-blue-700 border-blue-200',
                'In Progress': 'bg-purple-50 text-purple-700 border-purple-200',
                'Under Review': 'bg-amber-50 text-amber-800 border-amber-200',
                Resolved: 'bg-emerald-50 text-emerald-700 border-emerald-200'
              }[item.status || 'Open'];

              return (
                <div 
                  key={item.id} 
                  onClick={() => {
                    setSelectedBug(item);
                    setActiveModalTab('overview');
                  }}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-4 hover:bg-slate-50/70 px-3 rounded-xl transition-colors group cursor-pointer"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="size-9 rounded-xl bg-slate-100/80 border border-slate-200/60 flex items-center justify-center text-slate-500 shrink-0 group-hover:bg-indigo-50 group-hover:text-indigo-700 transition-colors">
                      <FileText className="size-4.5"/>
                    </div>
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[10px] font-mono font-bold text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded">
                          {item.bugCode}
                        </span>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${severityStyles}`}>
                          {item.severity}
                        </span>
                        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${statusStyles}`}>
                          {item.status}
                        </span>
                      </div>
                      <span className="text-xs font-semibold text-slate-800 group-hover:text-indigo-900 transition-colors block truncate">
                        {item.title}
                      </span>
                    </div>
                  </div>

                  {/* Actions & Meta */}
                  <div className="flex items-center gap-3 self-end sm:self-center shrink-0">
                    <span className="text-[11px] text-slate-400 font-medium hidden md:inline">
                      Assigned: <strong className="text-slate-700">{item.assignedTo}</strong>
                    </span>

                    {/* Quick Resolve Button */}
                    <button
                      type="button"
                      onClick={(e) => handleToggleResolved(item.id, e)}
                      className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-lg border transition-all cursor-pointer ${
                        item.status === 'Resolved'
                          ? 'bg-emerald-100 text-emerald-800 border-emerald-200 hover:bg-emerald-200'
                          : 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-emerald-50 hover:text-emerald-700 hover:border-emerald-200'
                      }`}
                      title={item.status === 'Resolved' ? 'Reopen Bug' : 'Mark Fix Resolved'}
                    >
                      <CheckCircle2 className="size-3.5" />
                      <span>{item.status === 'Resolved' ? 'Resolved' : 'Mark Fix Resolved'}</span>
                    </button>

                    <button 
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedBug(item);
                        setActiveModalTab('overview');
                      }}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700 hover:text-indigo-600 transition-colors px-2 py-1 rounded-lg hover:bg-slate-100"
                    >
                      <span>Edit</span>
                      <ArrowUpRight className="size-3.5"/>
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Add Bug Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4 animate-fade-in">
          <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-100 p-6 space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-indigo-50 text-indigo-700">
                  <AlertCircle className="size-5" />
                </div>
                <h3 className="text-base font-bold text-slate-900">Add New Reported Bug</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="text-slate-400 hover:text-slate-700 p-1 rounded-lg hover:bg-slate-100"
              >
                <X className="size-5" />
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-slate-700">Bug Title / Issue Summary</label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Safety report export fails on large dataset..."
                  className="w-full p-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 placeholder:text-slate-500 placeholder:opacity-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 font-medium"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700">Severity Level</label>
                <select
                  value={newSeverity}
                  onChange={(e) => setNewSeverity(e.target.value as BugSeverity)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-white font-semibold"
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                  <option value="Critical">Critical</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700">Description / Reproduction Steps</label>
                <textarea
                  rows={3}
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  placeholder="Describe the bug behavior and steps to reproduce..."
                  className="w-full p-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 placeholder:text-slate-500 placeholder:opacity-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={addBugMutation.isPending}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0c1938] hover:bg-[#162a5c] text-white font-bold rounded-xl transition-all shadow-xs cursor-pointer"
                >
                  {addBugMutation.isPending ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <Plus className="size-4" />
                  )}
                  <span>Add Bug to Queue</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Full Detailed Bug Drawer / Modal */}
      {selectedBug && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4 animate-fade-in">
          <div className="w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden flex flex-col max-h-[90vh]">
            {/* Modal Header */}
            <div className="p-6 bg-slate-900 text-white flex items-start justify-between">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-mono font-bold bg-white/10 text-white px-2 py-0.5 rounded">
                    {selectedBug.bugCode}
                  </span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-200 border border-indigo-400/20">
                    Severity: {selectedBug.severity}
                  </span>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-200 border border-emerald-400/20">
                    Status: {selectedBug.status}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-white leading-snug">
                  {selectedBug.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedBug(null)}
                className="text-white/60 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors"
              >
                <X className="size-5" />
              </button>
            </div>

            {/* Modal Tabs Header */}
            <div className="flex items-center gap-2 px-6 pt-3 border-b border-slate-200 text-xs bg-slate-50">
              <button
                type="button"
                onClick={() => setActiveModalTab('overview')}
                className={`py-2 px-3 font-bold border-b-2 transition-all cursor-pointer ${
                  activeModalTab === 'overview'
                    ? 'border-indigo-600 text-indigo-900'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                Overview & Assignment
              </button>
              <button
                type="button"
                onClick={() => setActiveModalTab('attachments')}
                className={`py-2 px-3 font-bold border-b-2 transition-all cursor-pointer flex items-center gap-1.5 ${
                  activeModalTab === 'attachments'
                    ? 'border-indigo-600 text-indigo-900'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <Paperclip className="size-3.5" />
                <span>Attachments ({(selectedBug.attachments || []).length})</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveModalTab('notes')}
                className={`py-2 px-3 font-bold border-b-2 transition-all cursor-pointer flex items-center gap-1.5 ${
                  activeModalTab === 'notes'
                    ? 'border-indigo-600 text-indigo-900'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <MessageSquare className="size-3.5" />
                <span>Internal Notes ({(selectedBug.internalNotes || []).length})</span>
              </button>
            </div>

            {/* Modal Content Body */}
            <div className="p-6 space-y-5 overflow-y-auto flex-1 text-xs">
              {activeModalTab === 'overview' && (
                <div className="space-y-5">
                  {/* Reporter & Submitted Date Row */}
                  <div className="grid grid-cols-2 gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200/60">
                    <div className="space-y-1">
                      <span className="text-[10px] font-bold uppercase text-slate-400 tracking-wider flex items-center gap-1">
                        <User className="size-3" /> Reporter
                      </span>
                      <p className="font-bold text-slate-900">{selectedBug.reporterName || 'Support User'}</p>
                      <p className="text-[11px] text-slate-500">{selectedBug.reporterEmail || 'user@platform.io'}</p>
                    </div>
                    <div className="space-y-1">
                      <span className="text-[10px] font-bold uppercase text-slate-400 tracking-wider flex items-center gap-1">
                        <Clock className="size-3" /> Submitted Date
                      </span>
                      <p className="font-bold text-slate-900">{selectedBug.submittedDate}</p>
                    </div>
                  </div>

                  {/* Description */}
                  <div className="space-y-1.5">
                    <h4 className="font-bold text-slate-800">Bug Description / Steps</h4>
                    <p className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/60 text-slate-600 text-xs leading-relaxed">
                      {selectedBug.description || 'No detailed reproduction steps provided.'}
                    </p>
                  </div>

                  {/* Feature 1 & 3: Assign Staff & Change Severity & Status */}
                  <div className="grid grid-cols-3 gap-3 p-4 rounded-2xl bg-slate-50/70 border border-slate-200/60">
                    <div className="space-y-1">
                      <label className="font-bold text-slate-700 flex items-center gap-1">
                        <UserCheck className="size-3 text-slate-400" /> Assignee
                      </label>
                      <select
                        value={selectedBug.assignedTo}
                        onChange={(e) => handleAssigneeChange(selectedBug.id, e.target.value)}
                        className="w-full p-2 rounded-xl border border-slate-200 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 font-semibold"
                      >
                        <option value="Unassigned">Unassigned</option>
                        <option value="Maya Chen">Maya Chen</option>
                        <option value="Jordan Lee">Jordan Lee</option>
                        <option value="Alex Vance">Alex Vance</option>
                        <option value="You">You (Engineer)</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="font-bold text-slate-700 flex items-center gap-1">
                        <ShieldAlert className="size-3 text-slate-400" /> Severity
                      </label>
                      <select
                        value={selectedBug.severity}
                        onChange={(e) => handleSeverityChange(selectedBug.id, e.target.value as BugSeverity)}
                        className="w-full p-2 rounded-xl border border-slate-200 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 font-semibold"
                      >
                        <option value="Low">Low</option>
                        <option value="Medium">Medium</option>
                        <option value="High">High</option>
                        <option value="Critical">Critical</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="font-bold text-slate-700 flex items-center gap-1">
                        <Tag className="size-3 text-slate-400" /> Status
                      </label>
                      <select
                        value={selectedBug.status}
                        onChange={(e) => handleStatusChange(selectedBug.id, e.target.value as BugStatus)}
                        className="w-full p-2 rounded-xl border border-slate-200 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 font-semibold"
                      >
                        <option value="Open">Open</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Under Review">Under Review</option>
                        <option value="Resolved">Resolved</option>
                      </select>
                    </div>
                  </div>
                </div>
              )}

              {/* Feature 2: Review Attachments */}
              {activeModalTab === 'attachments' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="font-bold text-slate-900">Attachments & Reproduction Evidence</h4>
                    <span className="text-[11px] text-slate-400 font-medium">
                      {(selectedBug.attachments || []).length} file(s)
                    </span>
                  </div>

                  {(selectedBug.attachments || []).length === 0 ? (
                    <div className="p-8 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-200 text-slate-400">
                      <Paperclip className="size-6 mx-auto mb-2 opacity-50" />
                      <p className="text-xs">No files attached to this bug report yet.</p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {(selectedBug.attachments || []).map((att) => (
                        <div
                          key={att.id}
                          className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 border border-slate-200/60 hover:bg-slate-100/70 transition-colors"
                        >
                          <div className="flex items-center gap-3">
                            <div className="size-8 rounded-lg bg-white border border-slate-200 text-indigo-600 flex items-center justify-center shadow-2xs">
                              <FileText className="size-4" />
                            </div>
                            <div>
                              <p className="font-bold text-slate-800 text-xs">{att.fileName}</p>
                              <p className="text-[10px] text-slate-400">{att.fileSize} • {att.fileType}</p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => alert(`Downloading attachment: ${att.fileName}`)}
                            className="inline-flex items-center gap-1 px-3 py-1 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-[11px] font-bold rounded-lg transition-colors cursor-pointer shadow-2xs"
                          >
                            <Download className="size-3 text-slate-500" />
                            <span>Download</span>
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Add New Attachment Mock Form */}
                  <div className="pt-2 flex items-center gap-2">
                    <input
                      type="text"
                      value={newAttachmentName}
                      onChange={(e) => setNewAttachmentName(e.target.value)}
                      placeholder="Add attachment filename (e.g. error_screenshot.png)..."
                      className="flex-1 p-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 placeholder:text-slate-500 placeholder:opacity-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 font-medium"
                    />
                    <button
                      type="button"
                      onClick={() => handleAddAttachment(selectedBug.id)}
                      className="px-3.5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl transition-all shadow-xs cursor-pointer flex items-center gap-1.5 shrink-0"
                    >
                      <Upload className="size-3.5" />
                      <span>Attach File</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Feature 2: Internal Notes */}
              {activeModalTab === 'notes' && (
                <div className="space-y-4">
                  <h4 className="font-bold text-slate-900">Internal Engineering Notes</h4>

                  {(selectedBug.internalNotes || []).length === 0 ? (
                    <div className="p-6 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-200 text-slate-400">
                      <MessageSquare className="size-6 mx-auto mb-2 opacity-50" />
                      <p className="text-xs">No internal notes added yet. Add a note below.</p>
                    </div>
                  ) : (
                    <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                      {(selectedBug.internalNotes || []).map((note) => (
                        <div
                          key={note.id}
                          className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/60 space-y-1.5"
                        >
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="font-bold text-slate-900 flex items-center gap-1.5">
                              <span className="size-5 rounded-full bg-indigo-100 text-indigo-800 text-[10px] flex items-center justify-center font-bold">
                                {note.authorName.charAt(0)}
                              </span>
                              {note.authorName}
                            </span>
                            <span className="text-slate-400">{note.createdAt}</span>
                          </div>
                          <p className="text-slate-700 text-xs leading-relaxed pl-6">
                            {note.text}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Add Note Form */}
                  <div className="space-y-2 pt-2 border-t border-slate-100">
                    <label className="font-bold text-slate-800">Add Internal Note</label>
                    <textarea
                      rows={2}
                      value={newNoteText}
                      onChange={(e) => setNewNoteText(e.target.value)}
                      placeholder="Write internal findings, reproduction notes, or status updates..."
                      className="w-full p-3 rounded-2xl border border-slate-200 text-xs text-slate-900 placeholder:text-slate-500 placeholder:opacity-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                    />
                    <button
                      type="button"
                      onClick={() => handleAddNote(selectedBug.id)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0c1938] hover:bg-[#162a5c] text-white text-xs font-bold rounded-xl transition-all shadow-xs cursor-pointer"
                    >
                      <Send className="size-3.5" />
                      <span>Post Internal Note</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setSelectedBug(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
              >
                Close
              </button>

              <button
                type="button"
                onClick={() => handleToggleResolved(selectedBug.id)}
                className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-xl transition-all shadow-xs cursor-pointer ${
                  selectedBug.status === 'Resolved'
                    ? 'bg-amber-600 hover:bg-amber-700 text-white'
                    : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                }`}
              >
                <CheckCircle2 className="size-4" />
                <span>{selectedBug.status === 'Resolved' ? 'Reopen Bug' : 'Mark Fix Resolved'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
