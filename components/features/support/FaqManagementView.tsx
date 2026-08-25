'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import {
  useReactTable,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  flexRender,
  ColumnDef
} from '@tanstack/react-table';
import {
  Search,
  Download,
  Plus,
  Eye,
  Trash2,
  Pencil,
  ArrowUpCircle,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Loader2,
  ArrowLeft,
  X,
  CheckCircle2,
  HelpCircle,
  SlidersHorizontal,
  AlertTriangle
} from 'lucide-react';
import { useFaqData, useAddFaqItem } from '@/hooks/queries/useFaqs';
import { FaqItemRecord, FaqStatus, FaqCategory } from '@/types/faq';
import { toast } from 'sonner';

export default function FaqManagementView() {
  const { data, isLoading } = useFaqData();
  const addFaqMutation = useAddFaqItem();

  const [faqList, setFaqList] = useState<FaqItemRecord[]>([]);
  const [globalFilter, setGlobalFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [rowSelection, setRowSelection] = useState({});

  // Modals state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [previewFaq, setPreviewFaq] = useState<FaqItemRecord | null>(null);
  const [editingFaq, setEditingFaq] = useState<FaqItemRecord | null>(null);
  const [deletingFaqId, setDeletingFaqId] = useState<string | null>(null);

  // New FAQ form state
  const [newQuestion, setNewQuestion] = useState('');
  const [newAnswer, setNewAnswer] = useState('');
  const [newCategory, setNewCategory] = useState<FaqCategory>('Account');
  const [newStatus, setNewStatus] = useState<FaqStatus>('Unpublished');

  // Edit FAQ form state
  const [editQuestion, setEditQuestion] = useState('');
  const [editAnswer, setEditAnswer] = useState('');
  const [editCategory, setEditCategory] = useState<FaqCategory>('Account');
  const [editStatus, setEditStatus] = useState<FaqStatus>('Published');

  // Sync initial query data to state for immediate inline edits/deletes/publishes
  React.useEffect(() => {
    if (data?.faqs) {
      setFaqList(data.faqs);
    }
  }, [data]);

  // Derived metrics
  const metrics = useMemo(() => {
    const unpublishedCount = faqList.filter((f) => f.status === 'Unpublished').length;
    const publishedCount = faqList.filter((f) => f.status === 'Published').length;
    const draftCount = faqList.filter((f) => f.status === 'Draft').length;
    return { unpublishedCount, publishedCount, draftCount };
  }, [faqList]);

  // Filtered dataset
  const filteredData = useMemo(() => {
    return faqList.filter((f) => {
      const matchCategory = categoryFilter === 'All' || f.category === categoryFilter;
      return matchCategory;
    });
  }, [faqList, categoryFilter]);

  // Selected items for bulk operations
  const selectedRowIndexes = Object.keys(rowSelection).map(Number);
  const selectedFaqs = selectedRowIndexes.map((idx) => filteredData[idx]).filter(Boolean);

  const handleBulkDelete = () => {
    const selectedIds = new Set(selectedFaqs.map((f) => f.id));
    setFaqList((prev) => prev.filter((f) => !selectedIds.has(f.id)));
    setRowSelection({});
    toast.success(`Deleted ${selectedIds.size} FAQs`);
  };

  const handleBulkStatusChange = (newStatus: FaqStatus) => {
    const selectedIds = new Set(selectedFaqs.map((f) => f.id));
    setFaqList((prev) =>
      prev.map((f) => (selectedIds.has(f.id) ? { ...f, status: newStatus } : f))
    );
    setRowSelection({});
    toast.success(`Updated status to ${newStatus} for ${selectedIds.size} FAQs`);
  };

  // Actions handlers
  const handleTogglePublish = (faqId: string) => {
    let updatedStatus: FaqStatus = 'Published';
    setFaqList((prev) =>
      prev.map((f) => {
        if (f.id === faqId) {
          const nextStatus: FaqStatus = f.status === 'Published' ? 'Unpublished' : 'Published';
          updatedStatus = nextStatus;
          return { ...f, status: nextStatus, updatedDate: new Date().toLocaleDateString('en-US') };
        }
        return f;
      })
    );
    toast.success(`FAQ status toggled to ${updatedStatus}`);
  };

  const confirmDeleteFaq = (faqId: string) => {
    setFaqList((prev) => prev.filter((f) => f.id !== faqId));
    setDeletingFaqId(null);
    toast.success('FAQ deleted successfully');
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newQuestion.trim() || !newAnswer.trim()) return;

    addFaqMutation.mutate(
      {
        question: newQuestion.trim(),
        answer: newAnswer.trim(),
        category: newCategory,
        status: newStatus
      },
      {
        onSuccess: (created) => {
          setFaqList((prev) => [created, ...prev]);
          setNewQuestion('');
          setNewAnswer('');
          setIsAddModalOpen(false);
          toast.success('New FAQ added successfully!');
        }
      }
    );
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingFaq || !editQuestion.trim() || !editAnswer.trim()) return;

    setFaqList((prev) =>
      prev.map((f) => {
        if (f.id === editingFaq.id) {
          return {
            ...f,
            question: editQuestion.trim(),
            answer: editAnswer.trim(),
            category: editCategory,
            status: editStatus,
            updatedDate: new Date().toLocaleDateString('en-US')
          };
        }
        return f;
      })
    );
    setEditingFaq(null);
    toast.success('FAQ updated successfully!');
  };

  // CSV Export handler
  const handleExportData = () => {
    const headers = ['ID', 'Question', 'Answer', 'Category', 'Created Date', 'Updated Date', 'Status'];
    const csvRows = filteredData.map((f) => [
      f.id,
      `"${f.question.replace(/"/g, '""')}"`,
      `"${f.answer.replace(/"/g, '""')}"`,
      f.category,
      f.createdDate,
      f.updatedDate,
      f.status
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...csvRows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `faq_export_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success(`Exported ${filteredData.length} FAQs to CSV`);
  };

  // Table Columns Definition
  const columns = useMemo<ColumnDef<FaqItemRecord>[]>(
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
            className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 size-3.5 cursor-pointer"
          />
        )
      },
      {
        accessorKey: 'question',
        header: 'Question',
        cell: ({ row }) => (
          <div className="space-y-0.5 max-w-[260px]">
            <p className="text-xs font-bold text-slate-900 leading-snug">
              {row.original.question}
            </p>
            <p className="text-[11px] text-slate-500 line-clamp-1 leading-relaxed">
              {row.original.answer}
            </p>
          </div>
        )
      },
      {
        accessorKey: 'category',
        header: 'Category',
        cell: (info) => (
          <span className="inline-flex items-center text-xs text-slate-700 font-semibold bg-slate-100 px-2.5 py-0.5 rounded-md border border-slate-200/60">
            {info.getValue<string>()}
          </span>
        )
      },
      {
        accessorKey: 'createdDate',
        header: 'Created Date',
        cell: (info) => <span className="text-[11px] text-slate-500 font-medium">{info.getValue<string>()}</span>
      },
      {
        accessorKey: 'updatedDate',
        header: 'Updated Date',
        cell: (info) => <span className="text-[11px] text-slate-500 font-medium">{info.getValue<string>()}</span>
      },
      {
        accessorKey: 'status',
        header: 'Status',
        cell: (info) => {
          const status = info.getValue<FaqStatus>();
          const styles = {
            Published: 'bg-emerald-100 text-emerald-700 border-emerald-200',
            Unpublished: 'bg-amber-100 text-amber-800 border-amber-200',
            Draft: 'bg-rose-100 text-rose-700 border-rose-200'
          }[status];
          return (
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${styles}`}>
              {status}
            </span>
          );
        }
      },
      {
        id: 'actions',
        header: 'Actions',
        cell: ({ row }) => (
          <div className="flex items-center gap-1 text-slate-400">
            <button
              type="button"
              onClick={() => setPreviewFaq(row.original)}
              className="p-1.5 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors cursor-pointer"
              title="Preview FAQ"
            >
              <Eye className="size-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                setEditingFaq(row.original);
                setEditQuestion(row.original.question);
                setEditAnswer(row.original.answer);
                setEditCategory(row.original.category);
                setEditStatus(row.original.status);
              }}
              className="p-1.5 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors cursor-pointer"
              title="Edit FAQ"
            >
              <Pencil className="size-4" />
            </button>
            <button
              type="button"
              onClick={() => handleTogglePublish(row.original.id)}
              className="p-1.5 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors cursor-pointer"
              title={row.original.status === 'Published' ? 'Unpublish' : 'Publish'}
            >
              <ArrowUpCircle className="size-4" />
            </button>
            <button
              type="button"
              onClick={() => setDeletingFaqId(row.original.id)}
              className="p-1.5 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
              title="Delete FAQ"
            >
              <Trash2 className="size-4" />
            </button>
          </div>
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
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: {
      pagination: {
        pageSize: 5
      }
    }
  });

  if (isLoading || !data) {
    return (
      <div className="min-h-[60vh] p-8 flex flex-col items-center justify-center gap-3 text-slate-400">
        <Loader2 className="size-8 animate-spin text-[#1E254B]"/>
        <span className="text-xs font-semibold tracking-wide text-slate-600">Loading FAQ Control Center...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in-up">
      {/* Navigation & Header */}
      <div>
        <Link
          href="/support"
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-slate-900 transition-colors mb-3 group"
        >
          <ArrowLeft className="size-4 text-slate-400 group-hover:-translate-x-0.5 transition-transform" />
          <span>Back to Support</span>
        </Link>

        <div>
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2.5 py-0.5 rounded-md border border-indigo-100">
            FQA SUITE
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-1">
            FAQ Management Center
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5 leading-relaxed">
            Manage frequently asked questions for your customers.
          </p>
        </div>
      </div>

      {/* Top KPI Metric Cards (3-Card Strip) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Card 1: Unpublished */}
        <div className="bg-amber-50 border border-amber-100 rounded-2xl p-5 text-amber-800 shadow-2xs space-y-1">
          <p className="text-xs font-bold uppercase tracking-wider opacity-80">Unpublished</p>
          <p className="text-3xl font-extrabold">{metrics.unpublishedCount}</p>
        </div>

        {/* Card 2: Published */}
        <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-5 text-emerald-800 shadow-2xs space-y-1">
          <p className="text-xs font-bold uppercase tracking-wider opacity-80">Published</p>
          <p className="text-3xl font-extrabold">{metrics.publishedCount}</p>
        </div>

        {/* Card 3: Draft */}
        <div className="bg-rose-50 border border-rose-100 rounded-2xl p-5 text-rose-800 shadow-2xs space-y-1">
          <p className="text-xs font-bold uppercase tracking-wider opacity-80">Draft</p>
          <p className="text-3xl font-extrabold">{metrics.draftCount}</p>
        </div>
      </div>

      {/* Main Table Card Container */}
      <div className="bg-white border border-slate-200/80 rounded-3xl p-6 shadow-sm space-y-5">
        {/* Toolbar & Filters Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <h2 className="text-base font-bold text-slate-900 tracking-tight">FQA Lists</h2>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Search Input */}
            <div className="relative min-w-[200px]">
              <Search className="size-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={globalFilter ?? ''}
                onChange={(e) => setGlobalFilter(e.target.value)}
                placeholder="Search for FQA..."
                className="w-full bg-slate-50/70 border border-slate-200 rounded-xl py-2 pl-9 pr-3 text-xs text-slate-900 placeholder:text-slate-500 placeholder:opacity-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium"
              />
            </div>

            {/* Category Dropdown */}
            <div className="relative">
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="appearance-none bg-slate-50/70 border border-slate-200 rounded-xl py-2 pl-3 pr-8 text-xs font-semibold text-slate-700 cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
              >
                <option value="All">Category: All</option>
                <option value="Account">Account</option>
                <option value="Billing">Billing</option>
                <option value="Support">Support</option>
                <option value="General">General</option>
              </select>
              <ChevronDown className="size-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none"/>
            </div>

            {/* Export Data Button */}
            <button
              type="button"
              onClick={handleExportData}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold rounded-xl transition-all shadow-2xs cursor-pointer active:scale-98"
            >
              <Download className="size-3.5 text-slate-500" />
              <span>Export Data</span>
            </button>

            {/* + ADD New FAQ Button */}
            <button
              type="button"
              onClick={() => setIsAddModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#1E254B] hover:bg-[#161B37] text-white text-xs font-semibold rounded-xl transition-all shadow-xs cursor-pointer active:scale-98"
            >
              <Plus className="size-4" />
              <span>Add New FAQ</span>
            </button>
          </div>
        </div>

        {/* Bulk Selection Toolbar */}
        {selectedFaqs.length > 0 && (
          <div className="flex items-center justify-between p-3 rounded-2xl bg-indigo-50 border border-indigo-100 text-xs">
            <span className="font-bold text-indigo-950">{selectedFaqs.length} FAQs selected</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleBulkStatusChange('Published')}
                className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl transition-all cursor-pointer"
              >
                Publish Selected
              </button>
              <button
                type="button"
                onClick={() => handleBulkStatusChange('Unpublished')}
                className="px-3 py-1 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-xl transition-all cursor-pointer"
              >
                Unpublish Selected
              </button>
              <button
                type="button"
                onClick={handleBulkDelete}
                className="px-3 py-1 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl transition-all cursor-pointer flex items-center gap-1"
              >
                <Trash2 className="size-3.5" />
                Delete Selected
              </button>
            </div>
          </div>
        )}

        {/* Data Table */}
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
                  <td colSpan={7} className="py-12 text-center text-slate-400 text-xs">
                    No FAQs match your search or filter.
                  </td>
                </tr>
              ) : (
                table.getRowModel().rows.map((row) => (
                  <tr key={row.id} className="hover:bg-slate-50/80 transition-colors">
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

        {/* Pagination Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2 text-xs text-slate-500">
          <span className="font-medium">
            Showing {table.getRowModel().rows.length} of {filteredData.length} entries
          </span>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => table.previousPage()}
              disabled={!table.getCanPreviousPage()}
              className="inline-flex items-center gap-1 px-3 py-1.5 border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer font-medium"
            >
              <ChevronLeft className="size-3.5" />
              <span>Previous</span>
            </button>

            {Array.from({ length: table.getPageCount() }, (_, i) => i + 1).map((pageNumber) => {
              const isCurrent = table.getState().pagination.pageIndex + 1 === pageNumber;
              return (
                <button
                  key={pageNumber}
                  type="button"
                  onClick={() => table.setPageIndex(pageNumber - 1)}
                  className={`size-8 rounded-lg font-bold text-xs transition-all cursor-pointer ${
                    isCurrent
                      ? 'bg-[#1E254B] text-white shadow-2xs'
                      : 'border border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {pageNumber}
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => table.nextPage()}
              disabled={!table.getCanNextPage()}
              className="inline-flex items-center gap-1 px-3 py-1.5 border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer font-medium"
            >
              <span>Next</span>
              <ChevronRight className="size-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Add New FAQ Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4 animate-fade-in">
          <div className="w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-100 p-6 space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-indigo-50 text-indigo-700">
                  <HelpCircle className="size-5" />
                </div>
                <h3 className="text-base font-bold text-slate-900">Add New FAQ</h3>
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
                <label className="font-bold text-slate-700">Question</label>
                <input
                  type="text"
                  required
                  value={newQuestion}
                  onChange={(e) => setNewQuestion(e.target.value)}
                  placeholder="e.g. How do I request location permission..."
                  className="w-full p-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 placeholder:text-slate-500 placeholder:opacity-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 font-medium"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700">Answer</label>
                <textarea
                  rows={3}
                  required
                  value={newAnswer}
                  onChange={(e) => setNewAnswer(e.target.value)}
                  placeholder="Detailed instructions or answer..."
                  className="w-full p-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 placeholder:text-slate-500 placeholder:opacity-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Category</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as FaqCategory)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-white"
                  >
                    <option value="Account">Account</option>
                    <option value="Billing">Billing</option>
                    <option value="Support">Support</option>
                    <option value="General">General</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Initial Status</label>
                  <select
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value as FaqStatus)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-white"
                  >
                    <option value="Unpublished">Unpublished</option>
                    <option value="Published">Published</option>
                    <option value="Draft">Draft</option>
                  </select>
                </div>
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
                  disabled={addFaqMutation.isPending}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#1E254B] hover:bg-[#161B37] text-white font-bold rounded-xl transition-all shadow-xs cursor-pointer"
                >
                  {addFaqMutation.isPending ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <Plus className="size-4" />
                  )}
                  <span>Save FAQ</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Preview FAQ Modal */}
      {previewFaq && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4 animate-fade-in">
          <div className="w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-100 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded-md border border-indigo-100">
                  {previewFaq.category}
                </span>
                <span className="text-[10px] font-bold text-slate-400 font-mono">
                  {previewFaq.id}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setPreviewFaq(null)}
                className="text-slate-400 hover:text-slate-700 p-1 rounded-lg hover:bg-slate-100"
              >
                <X className="size-5" />
              </button>
            </div>

            <div className="space-y-2">
              <h3 className="text-base font-bold text-slate-900 leading-snug">
                {previewFaq.question}
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed p-4 rounded-2xl bg-slate-50 border border-slate-100">
                {previewFaq.answer}
              </p>
            </div>

            <div className="flex items-center justify-between text-[11px] text-slate-400 pt-2 border-t border-slate-100">
              <span>Created: {previewFaq.createdDate}</span>
              <span>Status: <strong className="text-slate-700">{previewFaq.status}</strong></span>
            </div>
          </div>
        </div>
      )}

      {/* Edit FAQ Modal */}
      {editingFaq && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4 animate-fade-in">
          <div className="w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-100 p-6 space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-indigo-50 text-indigo-700">
                  <Pencil className="size-5" />
                </div>
                <h3 className="text-base font-bold text-slate-900">Edit FAQ Record</h3>
              </div>
              <button
                type="button"
                onClick={() => setEditingFaq(null)}
                className="text-slate-400 hover:text-slate-700 p-1 rounded-lg hover:bg-slate-100"
              >
                <X className="size-5" />
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-slate-700">Question</label>
                <input
                  type="text"
                  required
                  value={editQuestion}
                  onChange={(e) => setEditQuestion(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700">Answer</label>
                <textarea
                  rows={3}
                  required
                  value={editAnswer}
                  onChange={(e) => setEditAnswer(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Category</label>
                  <select
                    value={editCategory}
                    onChange={(e) => setEditCategory(e.target.value as FaqCategory)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-white"
                  >
                    <option value="Account">Account</option>
                    <option value="Billing">Billing</option>
                    <option value="Support">Support</option>
                    <option value="General">General</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Status</label>
                  <select
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value as FaqStatus)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-white"
                  >
                    <option value="Published">Published</option>
                    <option value="Unpublished">Unpublished</option>
                    <option value="Draft">Draft</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingFaq(null)}
                  className="px-4 py-2 font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#1E254B] hover:bg-[#161B37] text-white font-bold rounded-xl transition-all shadow-xs cursor-pointer"
                >
                  <CheckCircle2 className="size-4" />
                  <span>Update Record</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Delete Confirmation Modal */}
      {deletingFaqId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4 animate-fade-in">
          <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-100 p-6 space-y-5">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-2xl bg-rose-50 text-rose-600 border border-rose-100">
                <AlertTriangle className="size-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">Delete FAQ Record</h3>
                <p className="text-xs text-slate-500">Are you sure you want to permanently delete this FAQ?</p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeletingFaqId(null)}
                className="px-4 py-2 font-semibold text-slate-600 hover:text-slate-900 cursor-pointer text-xs"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => deletingFaqId && confirmDeleteFaq(deletingFaqId)}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-xl shadow-xs cursor-pointer"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
