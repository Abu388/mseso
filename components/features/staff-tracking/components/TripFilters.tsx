'use client';

import { useForm } from '@tanstack/react-form';
import { z } from 'zod';
import { Filter, RotateCcw } from 'lucide-react';

const filterSchema = z.object({
  status: z.enum(['all', 'Online', 'On Trip', 'Offline']),
  role: z.string(),
});

type FilterValues = z.infer<typeof filterSchema>;

const ROLES = ['all', 'Field Agent', 'Security Lead', 'Driver', 'Analyst', 'Medic', 'Coordinator'] as const;

interface TripFiltersProps {
  onFilterChange: (filters: FilterValues) => void;
  initialFilters: FilterValues;
}

export const TripFilters = ({ onFilterChange, initialFilters }: TripFiltersProps) => {
  const form = useForm({
    defaultValues: initialFilters,
    validators: {
      onChange: filterSchema,
    },
    onSubmit: async ({ value }) => {
      onFilterChange(value);
    },
  });

  const selectClass =
    'w-full bg-gray-50/80 border border-gray-200 rounded-xl py-2 px-3 text-xs text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 shadow-sm transition-all appearance-none cursor-pointer';

  const handleReset = () => {
    form.setFieldValue('status', 'all');
    form.setFieldValue('role', 'all');
    onFilterChange({ status: 'all', role: 'all' });
  };

  const isFiltered = form.state.values.status !== 'all' || form.state.values.role !== 'all';

  return (
    <div className="bg-white border border-gray-100 rounded-2xl shadow-sm p-4">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Filter className="size-3.5 text-slate-400" />
          <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Filters</h4>
        </div>
        {isFiltered && (
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1 text-[10px] font-semibold text-blue-600 hover:text-blue-700 transition-colors"
          >
            <RotateCcw className="size-3" />
            Reset
          </button>
        )}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          e.stopPropagation();
          form.handleSubmit();
        }}
        className="space-y-3"
      >
        <form.Field
          name="status"
          children={(field) => (
            <div>
              <label className="text-[10px] font-semibold text-slate-500 uppercase mb-1 block">Status</label>
              <select
                value={field.state.value}
                onChange={(e) => {
                  field.handleChange(e.target.value as FilterValues['status']);
                  setTimeout(() => form.handleSubmit(), 0);
                }}
                className={selectClass}
              >
                <option value="all">All Statuses</option>
                <option value="Online">Online</option>
                <option value="On Trip">On Trip</option>
                <option value="Offline">Offline</option>
              </select>
            </div>
          )}
        />

        <form.Field
          name="role"
          children={(field) => (
            <div>
              <label className="text-[10px] font-semibold text-slate-500 uppercase mb-1 block">Role</label>
              <select
                value={field.state.value as string}
                onChange={(e) => {
                  field.handleChange(e.target.value);
                  setTimeout(() => form.handleSubmit(), 0);
                }}
                className={selectClass}
              >
                {ROLES.map((r) => (
                  <option key={r} value={r}>
                    {r === 'all' ? 'All Roles' : r}
                  </option>
                ))}
              </select>
            </div>
          )}
        />
      </form>
    </div>
  );
};
