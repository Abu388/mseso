"use client";

import { useEffect } from "react";
import { useMap } from "react-leaflet";
import L from "leaflet";
import { useHazardZones } from "@/hooks/queries/useHazardZones";
import { useUpdateHazardZone } from "@/hooks/mutations/HazardZone/useUpdateHazardZone";
import { useDeleteHazardZone } from "@/hooks/mutations/HazardZone/useDeleteHazardZone";
import { geoJSONPolygonToLatLngs } from "@/lib/geo";
import type { HazardZone, HazardSeverity } from "@/types/hazardZone";

const SEVERITY_STYLE: Record<HazardSeverity, { color: string; fillOpacity: number }> = {
  HIGH: { color: "#ef4444", fillOpacity: 0.45 },
  MEDIUM: { color: "#f59e0b", fillOpacity: 0.35 },
  LOW: { color: "#eab308", fillOpacity: 0.25 },
};

function popupHtml(zone: HazardZone) {
  return `
    <div class="flex flex-col gap-2 min-w-[180px] p-1">
      <input type="text" class="hz-label bg-gray-50 border border-gray-200 text-gray-900 rounded px-2 py-1.5 text-xs outline-none focus:border-blue-500" value="${zone.title.replace(/"/g, "&quot;")}">
      <select class="hz-severity bg-gray-50 border border-gray-200 text-gray-900 rounded px-2 py-1.5 text-xs outline-none focus:border-blue-500">
        <option value="HIGH" ${zone.severity === "HIGH" ? "selected" : ""}>High severity</option>
        <option value="MEDIUM" ${zone.severity === "MEDIUM" ? "selected" : ""}>Medium severity</option>
        <option value="LOW" ${zone.severity === "LOW" ? "selected" : ""}>Low severity</option>
      </select>
      <div class="flex gap-2 mt-1">
        <button class="hz-save flex-1 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded px-2 py-1 text-xs transition-colors">Save</button>
        <button class="hz-delete px-2 py-1 text-xs text-red-600 hover:bg-red-50 font-medium rounded transition-colors">Delete</button>
      </div>
    </div>
  `;
}

export function HazardZoneLayer() {
  const map = useMap();
  const { data: zones = [] } = useHazardZones();
  const updateZone = useUpdateHazardZone();
  const deleteZone = useDeleteHazardZone();

  useEffect(() => {
    const group = L.featureGroup().addTo(map);

    zones.forEach((zone) => {
      const style = SEVERITY_STYLE[zone.severity];
      const layer = L.polygon(geoJSONPolygonToLatLngs(zone.geometry), {
        color: style.color,
        weight: 2,
        dashArray: "6,4",
        fillColor: style.color,
        fillOpacity: style.fillOpacity,
      });

      layer.bindPopup(popupHtml(zone));

      layer.on("popupopen", (e: any) => {
        const el = e.popup.getElement();
        if (!el) return;

        el.querySelector(".hz-save")?.addEventListener("click", () => {
          const title = (el.querySelector(".hz-label") as HTMLInputElement).value;
          const severity = (el.querySelector(".hz-severity") as HTMLSelectElement).value as HazardSeverity;
          updateZone.mutate({ id: zone.id, data: { title, severity } });
          layer.closePopup();
        });

        el.querySelector(".hz-delete")?.addEventListener("click", () => {
          deleteZone.mutate(zone.id);
        });
      });

      layer.addTo(group);
    });

    return () => {
      map.removeLayer(group);
    };
  }, [map, zones, updateZone, deleteZone]);

  return null;
}