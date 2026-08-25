'use client';

import dynamic from 'next/dynamic';
import type { TripLocationPickerMapInnerProps } from './TripLocationPickerMapInner';

const TripLocationPickerMapInner = dynamic(
  () => import('./TripLocationPickerMapInner'),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-[360px] bg-slate-50 border border-gray-200 rounded-2xl flex items-center justify-center">
        <div className="flex flex-col items-center gap-2 text-slate-400">
          <div className="size-5 border-2 border-slate-300 border-t-blue-500 rounded-full animate-spin" />
          <p className="text-xs font-medium">Loading interactive map...</p>
        </div>
      </div>
    ),
  }
);

export const TripLocationPickerMap = (props: TripLocationPickerMapInnerProps) => {
  return <TripLocationPickerMapInner {...props} />;
};
