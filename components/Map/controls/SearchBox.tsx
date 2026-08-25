"use client";

import { useState, useRef, useEffect } from "react";
import { useGeocode } from "@/hooks/queries/useGeocode";
import type { GeocodeResult } from "@/types/map";

interface Props {
  placeholder?: string;
  value?: string;
  onSelect: (result: GeocodeResult) => void;
  onNoResultsClickPin?: () => void;
  className?: string;
}

export default function SearchBox({
  placeholder = "Search a place",
  value,
  onSelect,
  onNoResultsClickPin,
  className,
}: Props) {
  const [query, setQuery] = useState(value ?? "");
  const [prevValue, setPrevValue] = useState(value);
  const [isOpen, setIsOpen] = useState(false);
  const { data: results = [], isFetching } = useGeocode(query);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Sync external value when prop changes (React 19 standard state-from-props pattern)
  if (value !== prevValue) {
    setPrevValue(value);
    setQuery(value ?? "");
  }

  // Close the dropdown on any click outside this component.
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div ref={containerRef} className={`relative w-full ${className ?? ""}`}>
      <input
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setIsOpen(true); // typing reopens it
        }}
        onFocus={() => {
          if (query.trim().length > 1) setIsOpen(true);
        }}
        placeholder={placeholder}
        className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900 outline-none focus:border-gray-500"
      />
      {isOpen && query.trim().length > 1 && (
        <div className="absolute z-[500] mt-1 w-full rounded-md border border-gray-200 bg-white shadow-lg">
          {isFetching && <div className="px-3 py-2 text-xs text-gray-400">Searching…</div>}
          {!isFetching && results.length === 0 && (
            <div className="px-3 py-2 text-xs text-gray-500">
              <p className="text-gray-400">No matches found</p>
              {onNoResultsClickPin && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsOpen(false);
                    onNoResultsClickPin();
                  }}
                  className="mt-1.5 text-blue-600 hover:text-blue-700 font-semibold text-xs hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <span>📍</span> Can&apos;t find it? Pin on map
                </button>
              )}
            </div>
          )}
          {results.map((r) => (
            <div
              key={r.placeId}
              onClick={() => {
                onSelect(r);
                setQuery(r.displayName);
                setIsOpen(false); // close immediately on selection
              }}
              className="cursor-pointer px-3 py-2 text-sm text-gray-900 hover:bg-gray-50"
            >
              {r.displayName}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}