'use client';

import { MapLayer, MapLayerKey } from '@/types/dashboard';
import { Layers } from 'lucide-react';
import { useState } from 'react';

interface MapLayersFilterProps {
  layersConfig: MapLayer[];
  activeLayers: Record<MapLayerKey, boolean>;
  onLayerToggle: (key: MapLayerKey) => void;
}

export const MapLayersFilter = ({
  layersConfig,
  activeLayers,
  onLayerToggle
}: MapLayersFilterProps) => {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <>
      {/* Desktop: always visible panel */}
      <div className="hidden sm:block absolute top-4 sm:top-6 right-4 sm:right-6 bg-white/95 backdrop-blur-md p-5 rounded-2xl shadow-xl border border-gray-100 w-[230px] z-[1000]">
        <h4 className="text-gray-900 font-bold text-sm mb-4">Map Layers</h4>
        <div className="space-y-3">
          {layersConfig.map((layer) => (
            <label
              key={layer.key}
              className="flex items-center justify-between cursor-pointer select-none group"
            >
              <div className="flex items-center gap-3">
                <span className={`size-2.5 rounded-full ${layer.dotColor}`}></span>
                <span className="text-gray-700 text-sm font-medium group-hover:text-gray-900 transition-colors">
                  {layer.label}
                </span>
              </div>
              <input
                type="checkbox"
                checked={activeLayers[layer.key] ?? layer.isChecked}
                onChange={() => onLayerToggle(layer.key)}
                className="accent-blue-600 size-4 rounded cursor-pointer"
              />
            </label>
          ))}
        </div>
      </div>

      {/* Mobile: toggle button + bottom sheet */}
      <div className="sm:hidden">
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="absolute bottom-4 right-4 z-[1000] flex h-11 w-11 items-center justify-center rounded-full bg-white shadow-lg border border-gray-200 text-slate-600 transition-all duration-200 hover:bg-slate-50 active:scale-95"
          aria-label="Toggle map layers"
        >
          <Layers className="h-5 w-5" />
        </button>

        {isExpanded && (
          <div className="absolute bottom-18 right-4 z-[1000] bg-white/95 backdrop-blur-md p-5 rounded-2xl shadow-xl border border-gray-100 w-[220px] animate-fade-in-up">
            <h4 className="text-gray-900 font-bold text-sm mb-4">Map Layers</h4>
            <div className="space-y-3">
              {layersConfig.map((layer) => (
                <label
                  key={layer.key}
                  className="flex items-center justify-between cursor-pointer select-none group"
                >
                  <div className="flex items-center gap-3">
                    <span className={`size-2.5 rounded-full ${layer.dotColor}`}></span>
                    <span className="text-gray-700 text-sm font-medium group-hover:text-gray-900 transition-colors">
                      {layer.label}
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={activeLayers[layer.key] ?? layer.isChecked}
                    onChange={() => onLayerToggle(layer.key)}
                    className="accent-blue-600 size-4 rounded cursor-pointer"
                  />
                </label>
              ))}
            </div>
          </div>
        )}
      </div>
    </>
  );
};
