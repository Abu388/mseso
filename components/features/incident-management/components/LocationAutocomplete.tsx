'use client';

import { useState, useRef, useEffect } from 'react';
import { Navigation, MapPin, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

const PUBLIC_NOMINATIM = 'https://nominatim.openstreetmap.org';

interface GeocodeSuggestion {
  placeId: number;
  displayName: string;
  lat: number;
  lon: number;
}

async function fetchSuggestions(query: string, signal: AbortSignal): Promise<GeocodeSuggestion[]> {
  const url = `${PUBLIC_NOMINATIM}/search?q=${encodeURIComponent(query)}&format=json&limit=6&countrycodes=et&accept-language=en`;
  const res = await fetch(url, {
    headers: { 'User-Agent': 'AccessSafetyPlatform/1.0' },
    signal,
  });
  if (!res.ok) throw new Error('Geocoding failed');
  const data = await res.json();
  return data.map((item: Record<string, string>) => ({
    placeId: Number(item.place_id),
    displayName: item.display_name,
    lat: parseFloat(item.lat),
    lon: parseFloat(item.lon),
  }));
}

interface LocationAutocompleteProps {
  value: string;
  onChange: (value: string) => void;
  error?: string;
}

export function LocationAutocomplete({ value, onChange, error }: LocationAutocompleteProps) {
  const [query, setQuery] = useState(value);
  const [suggestions, setSuggestions] = useState<GeocodeSuggestion[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null!);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>(undefined!);
  const abortRef = useRef<AbortController>(undefined!);
  const searchIdRef = useRef(0);

  useEffect(() => {
    setQuery(value);
  }, [value]);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setSuggestions([]);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const doSearch = async (q: string) => {
    if (q.trim().length <= 1) {
      setSuggestions([]);
      return;
    }

    abortRef.current?.abort();
    const id = ++searchIdRef.current;
    const controller = new AbortController();
    abortRef.current = controller;

    const timeout = setTimeout(() => controller.abort(), 5000);
    setIsSearching(true);

    try {
      const results = await fetchSuggestions(q, controller.signal);
      if (id === searchIdRef.current) {
        setSuggestions(results);
      }
    } catch {
      if (id === searchIdRef.current) {
        setSuggestions([]);
        setIsSearching(false);
      }
    } finally {
      clearTimeout(timeout);
      if (id === searchIdRef.current) {
        setIsSearching(false);
      }
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setQuery(val);
    onChange(val);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (val.trim().length > 1) {
      debounceRef.current = setTimeout(() => doSearch(val), 300);
    } else {
      setSuggestions([]);
    }
  };

  const handleSelect = (suggestion: GeocodeSuggestion) => {
    const short = suggestion.displayName.split(',')[0];
    setQuery(short);
    onChange(short);
    setSuggestions([]);
  };

  const handleGetCurrentLocation = () => {
    if (!navigator.geolocation) return;
    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        const loc = `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
        setQuery(loc);
        onChange(loc);
        setIsLocating(false);
      },
      () => {
        alert('Could not retrieve current location');
        setIsLocating(false);
      }
    );
  };

  const showDropdown = suggestions.length > 0 || isSearching;

  return (
    <div>
      <label className="flex items-center gap-1.5 text-sm font-semibold text-gray-700 mb-2">
        <MapPin className="size-4 text-red-500" />
        Location
      </label>
      <div className="relative" ref={wrapperRef}>
        <div className="flex gap-2">
          <div className="relative flex-1">
            <input
              type="text"
              value={query}
              onChange={handleInputChange}
              placeholder="Enter address or coordinates"
              className={cn(
                'w-full bg-gray-50/80 border border-gray-200 rounded-xl py-2.5 px-3 pr-9 text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 shadow-sm transition-all',
                error && 'border-red-400 focus:ring-red-500/20 focus:border-red-500'
              )}
            />
            {isSearching && (
              <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 size-4 text-gray-400 animate-spin" />
            )}
          </div>
          <button
            type="button"
            onClick={handleGetCurrentLocation}
            disabled={isLocating}
            title="Use current location"
            className="flex items-center justify-center size-10 bg-gray-100 hover:bg-gray-200 border border-gray-200 rounded-xl text-gray-600 hover:text-blue-600 transition-colors shrink-0 disabled:opacity-50"
          >
            {isLocating ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Navigation className="size-4" />
            )}
          </button>
        </div>

        {showDropdown && (
          <div className="absolute z-20 mt-1 w-[calc(100%-48px)] rounded-xl border border-gray-200 bg-white shadow-lg max-h-48 overflow-y-auto">
            {isSearching && (
              <div className="px-3 py-2 text-xs text-gray-400">Searching...</div>
            )}
            {!isSearching && suggestions.length === 0 && (
              <div className="px-3 py-2 text-xs text-gray-400">No matches</div>
            )}
            {!isSearching && suggestions.map((r) => {
              const parts = r.displayName.split(',').map(s => s.trim());
              const name = parts[0];
              const context = parts.length > 1 ? parts.slice(1).join(', ') : '';
              return (
                <button
                  key={r.placeId}
                  type="button"
                  onClick={() => handleSelect(r)}
                  className="w-full text-left px-3 py-2 hover:bg-blue-50 transition-colors border-b border-gray-100 last:border-0"
                >
                  <span className="text-sm text-gray-800">{name}</span>
                  {context && <span className="text-xs text-gray-400 ml-1">— {context}</span>}
                </button>
              );
            })}
          </div>
        )}
      </div>
      {error && (
        <p className="text-xs text-red-500 mt-1.5 flex items-center gap-1">
          <span className="size-1 rounded-full bg-red-500" />
          {error}
        </p>
      )}
    </div>
  );
}
