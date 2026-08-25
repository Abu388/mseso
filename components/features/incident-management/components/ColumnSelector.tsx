'use client';

import { useRef, useEffect, useState } from 'react';
import { ListFilter } from 'lucide-react';

export const COLUMN_DEFINITIONS = [
  { id: 'id', label: 'ID' },
  { id: 'date', label: 'Date' },
  { id: 'status', label: 'Status' },
  { id: 'severity', label: 'Severity' },
  { id: 'type', label: 'Type' },
  { id: 'location', label: 'Location' },
  { id: 'description', label: 'Description' },
  { id: 'assignedTo', label: 'Assigned To' },
  { id: 'lastUpdate', label: 'Last Update' }
] as const;

interface ColumnSelectorProps {
  columnVisibility: Record<string, boolean>;
  onColumnVisibilityChange: (updater: Record<string, boolean> | ((old: Record<string, boolean>) => Record<string, boolean>)) => void;
}

export const ColumnSelector = ({
  columnVisibility,
  onColumnVisibilityChange
}: ColumnSelectorProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [isOpen]);

  const isColumnVisible = (colId: string) => columnVisibility[colId] !== false;

  const toggleColumn = (colId: string) => {
    onColumnVisibilityChange((old) => ({
      ...old,
      [colId]: !isColumnVisible(colId)
    }));
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`p-2 border rounded-lg shadow-sm transition-colors ${
          isOpen
            ? 'text-blue-600 bg-blue-50 border-blue-200'
            : 'text-gray-600 bg-white border-gray-200 hover:bg-gray-50'
        }`}
        title="Toggle column visibility"
      >
        <ListFilter className="size-4" />
      </button>

      {isOpen && (
        <div className="absolute right-0 top-full mt-1 bg-white border border-gray-200 rounded-xl shadow-xl z-50 w-52 py-1 animate-fade-in-up">
          <p className="px-3 py-2 text-[11px] font-bold text-gray-400 uppercase tracking-wider border-b border-gray-100">
            Columns
          </p>
          <div className="py-1">
            {COLUMN_DEFINITIONS.map((col) => (
              <label
                key={col.id}
                className="flex items-center gap-2.5 px-3 py-2 cursor-pointer select-none hover:bg-gray-50 transition-colors"
              >
                <input
                  type="checkbox"
                  checked={isColumnVisible(col.id)}
                  onChange={() => toggleColumn(col.id)}
                  className="accent-blue-600 size-3.5 rounded cursor-pointer"
                />
                <span className="text-xs font-medium text-gray-700">{col.label}</span>
              </label>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
