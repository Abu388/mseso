'use client';

import { useState, useRef, useCallback } from 'react';
import { Search, Plus, X, Filter, CircleDot, ShieldAlert, Tag } from 'lucide-react';
import { ColumnFiltersState } from '@tanstack/react-table';
import { IncidentStatus, IncidentSeverity, IncidentType } from '@/types/incident';
import { ColumnSelector } from './ColumnSelector';

const STATUS_OPTIONS: { value: IncidentStatus; color: string }[] = [
  { value: 'Investigating', color: 'bg-blue-500' },
  { value: 'Open', color: 'bg-gray-500' },
  { value: 'Fixing', color: 'bg-amber-400' },
  { value: 'Resolved', color: 'bg-green-500' },
  { value: 'Closed', color: 'bg-gray-300' },
];

const SEVERITY_OPTIONS: { value: IncidentSeverity; color: string }[] = [
  { value: 'Critical', color: 'bg-red-500' },
  { value: 'Major', color: 'bg-amber-400' },
  { value: 'Minor', color: 'bg-blue-500' },
  { value: 'Low', color: 'bg-gray-400' },
];

const TYPE_OPTIONS: { value: IncidentType; icon: string }[] = [
  { value: 'Technical', icon: '🔧' },
  { value: 'Environmental', icon: '🌿' },
  { value: 'Security', icon: '🔒' },
  { value: 'Safety', icon: '⚠️' },
  { value: 'Other', icon: '📌' },
];

interface FilterDropdownProps {
  label: string;
  icon: React.ReactNode;
  options: { value: string; display?: string; color?: string; icon?: string }[];
  activeValue: string;
  onSelect: (value: string) => void;
}

const FilterDropdown = ({ label, icon, options, activeValue, onSelect }: FilterDropdownProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout>>(null);

  const handleEnter = useCallback(() => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setIsOpen(true);
  }, []);

  const handleLeave = useCallback(() => {
    timeoutRef.current = setTimeout(() => setIsOpen(false), 150);
  }, []);

  const handleSelect = (value: string) => {
    onSelect(activeValue === value ? '' : value);
    setIsOpen(false);
  };

  const activeOption = options.find((o) => o.value === activeValue);

  return (
    <div
      className="relative"
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
    >
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-1.5 px-3 py-2 text-sm font-medium rounded-lg border shadow-sm transition-all ${
          activeValue
            ? 'bg-blue-50 border-blue-200 text-blue-700 ring-1 ring-blue-200/50'
            : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300 hover:bg-gray-50'
        }`}
      >
        {activeOption?.color ? (
          <span className={`size-2 rounded-full ${activeOption.color}`} />
        ) : (
          icon
        )}
        <span>{activeValue || label}</span>
        {activeValue && (
          <span
            role="button"
            tabIndex={0}
            onClick={(e) => {
              e.stopPropagation();
              onSelect('');
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.stopPropagation();
                onSelect('');
              }
            }}
            className="ml-0.5 hover:text-red-500 transition-colors"
          >
            <X className="size-3" />
          </span>
        )}
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
          <div className="absolute left-0 top-full mt-1 z-50 bg-white border border-gray-200 rounded-xl shadow-xl py-1.5 min-w-42.5 animate-in fade-in slide-in-from-top-1 duration-150">
            <div className="px-3 py-1.5 text-[11px] font-bold text-gray-400 uppercase tracking-wider border-b border-gray-100 mb-1">
              Filter by {label}
            </div>
            {options.map((opt) => {
              const isActive = opt.value === activeValue;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => handleSelect(opt.value)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-blue-50 text-blue-700'
                      : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  {opt.color ? (
                    <span className={`size-2.5 rounded-full ${opt.color}`} />
                  ) : opt.icon ? (
                    <span className="text-sm leading-none">{opt.icon}</span>
                  ) : null}
                  <span>{opt.value}</span>
                  {isActive && (
                    <svg className="size-3.5 ml-auto text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
};

interface IncidentToolbarProps {
  globalFilter: string;
  onGlobalFilterChange: (val: string) => void;
  onAddIncidentClick: () => void;
  columnVisibility: Record<string, boolean>;
  onColumnVisibilityChange: (updater: Record<string, boolean> | ((old: Record<string, boolean>) => Record<string, boolean>)) => void;
  columnFilters: ColumnFiltersState;
  onColumnFiltersChange: (updater: ColumnFiltersState | ((old: ColumnFiltersState) => ColumnFiltersState)) => void;
}

export const IncidentToolbar = ({
  globalFilter,
  onGlobalFilterChange,
  onAddIncidentClick,
  columnVisibility,
  onColumnVisibilityChange,
  columnFilters,
  onColumnFiltersChange
}: IncidentToolbarProps) => {
  const getFilterValue = (columnId: string): string => {
    const filter = columnFilters.find((f) => f.id === columnId);
    return (filter?.value as string) ?? '';
  };

  const setFilterValue = (columnId: string, value: string) => {
    onColumnFiltersChange((old) => {
      if (!value) {
        return old.filter((f) => f.id !== columnId);
      }
      const existing = old.filter((f) => f.id !== columnId);
      return [...existing, { id: columnId, value }];
    });
  };

  const hasActiveFilters = columnFilters.length > 0;

  return (
    <div className="space-y-4 mb-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 px-2 py-1 text-xs font-semibold text-gray-400 uppercase tracking-wider">
            <Filter className="size-4" />
            Filters
          </div>

          <FilterDropdown
            label="Status"
            icon={<CircleDot className="size-4" />}
            options={STATUS_OPTIONS}
            activeValue={getFilterValue('status')}
            onSelect={(val) => setFilterValue('status', val)}
          />

          <FilterDropdown
            label="Severity"
            icon={<ShieldAlert className="size-4" />}
            options={SEVERITY_OPTIONS}
            activeValue={getFilterValue('severity')}
            onSelect={(val) => setFilterValue('severity', val)}
          />

          <FilterDropdown
            label="Type"
            icon={<Tag className="size-4" />}
            options={TYPE_OPTIONS}
            activeValue={getFilterValue('type')}
            onSelect={(val) => setFilterValue('type', val)}
          />

          {hasActiveFilters && (
            <button
              type="button"
              onClick={() => onColumnFiltersChange([])}
              className="flex items-center gap-1 px-3 py-2 text-sm font-medium text-red-600 bg-red-50 hover:bg-red-100 border border-red-200 rounded-lg transition-colors"
            >
              <X className="size-3" />
              Clear All
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 ml-auto">
          <ColumnSelector
            columnVisibility={columnVisibility}
            onColumnVisibilityChange={onColumnVisibilityChange}
          />
          <button
            type="button"
            onClick={onAddIncidentClick}
            className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg shadow-sm transition-colors"
          >
            <Plus className="size-4.5 stroke-[2.5]"/>
            Add Incident
          </button>
        </div>
      </div>

      <div className="relative">
        <input
          type="text"
          value={globalFilter ?? ''}
          onChange={(e) => onGlobalFilterChange(e.target.value)}
          placeholder="Search Incident..."
          className="w-full bg-white border border-gray-200 rounded-lg py-3 pl-4 pr-10 text-base text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 shadow-sm"
        />
        <Search className="size-5 text-gray-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"/>
      </div>
    </div>
  );
};
