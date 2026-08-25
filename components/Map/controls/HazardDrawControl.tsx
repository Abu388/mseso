'use client';

import { useEffect, useRef } from 'react';
import { useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet-draw';
import 'leaflet-draw/dist/leaflet.draw.css';
import { useCreateHazardZone } from '@/hooks/mutations/HazardZone/useCreateHazardZone';
import { leafletLayerToGeoJSONPolygon } from '@/lib/geo';

// TODO: replace with the real logged-in admin's id once auth is wired to .NET
const CURRENT_ADMIN_ID = 1;

export function HazardDrawControl() {
  const map = useMap();
  const featureGroupRef = useRef<L.FeatureGroup | null>(null);
  const drawControlRef = useRef<L.Control.Draw | null>(null);
  const createZone = useCreateHazardZone();

  useEffect(() => {
    const injectHazardPattern = () => {
      const svg = map.getContainer().querySelector('svg');
      if (!svg || svg.querySelector('#hazardStripes')) return;
      const ns = 'http://www.w3.org/2000/svg';
      const defs = document.createElementNS(ns, 'defs');
      defs.innerHTML = `
        <pattern id="hazardStripes" width="10" height="10" patternTransform="rotate(45)" patternUnits="userSpaceOnUse">
          <rect width="10" height="10" fill="#2a1210" fill-opacity="0.15"></rect>
          <line x1="0" y1="0" x2="0" y2="10" stroke="#ef4444" stroke-width="6"></line>
        </pattern>`;
      svg.insertBefore(defs, svg.firstChild);
    };
    setTimeout(injectHazardPattern, 100);

    if (!featureGroupRef.current) {
      featureGroupRef.current = new L.FeatureGroup().addTo(map);
    }

    const hazardStyle = {
      color: '#ef4444',
      weight: 2,
      dashArray: '6,4',
      fillColor: 'url(#hazardStripes)',
      fillOpacity: 0.55,
    };

    if (!drawControlRef.current) {
      drawControlRef.current = new L.Control.Draw({
        position: 'topleft',
        draw: {
          polyline: false,
          polygon: false,
          circle: false,
          marker: false,
          circlemarker: false,
          rectangle: { shapeOptions: hazardStyle },
        },
        edit: { featureGroup: featureGroupRef.current, remove: false },
      });
      map.addControl(drawControlRef.current);
    }

    const onDrawCreated = (e: any) => {
      const layer = e.layer as L.Polygon;

      const popupContent = `
        <div class="flex flex-col gap-2 min-w-[180px] p-1">
          <input type="text" class="hz-label bg-gray-50 border border-gray-200 text-gray-900 rounded px-2 py-1.5 text-xs outline-none focus:border-blue-500" placeholder="What happened here?">
          <select class="hz-severity bg-gray-50 border border-gray-200 text-gray-900 rounded px-2 py-1.5 text-xs outline-none focus:border-blue-500">
            <option value="HIGH">High severity</option>
            <option value="MEDIUM" selected>Medium severity</option>
            <option value="LOW">Low severity</option>
          </select>
          <p class="hz-error text-xs text-red-600 hidden"></p>
          <div class="flex gap-2 mt-1">
            <button class="hz-save flex-1 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded px-2 py-1 text-xs transition-colors">Save</button>
            <button class="hz-delete px-2 py-1 text-xs text-red-600 hover:bg-red-50 font-medium rounded transition-colors">Cancel</button>
          </div>
        </div>
      `;

      layer.bindPopup(popupContent);
      featureGroupRef.current?.addLayer(layer);
      setTimeout(() => layer.openPopup(), 50);

      layer.on('popupopen', (popupEvent: any) => {
        const el = popupEvent.popup.getElement();
        if (!el) return;

        el.querySelector('.hz-save')?.addEventListener('click', () => {
          const titleInput = el.querySelector('.hz-label') as HTMLInputElement;
          const severitySelect = el.querySelector('.hz-severity') as HTMLSelectElement;
          const errorEl = el.querySelector('.hz-error') as HTMLElement;
          const saveBtn = el.querySelector('.hz-save') as HTMLButtonElement;

          saveBtn.disabled = true;
          saveBtn.textContent = 'Saving...';
          errorEl.classList.add('hidden');

          createZone.mutate(
            {
              admin_id: CURRENT_ADMIN_ID,
              title: titleInput.value.trim() || 'Unnamed hazard',
              severity: severitySelect.value as 'HIGH' | 'MEDIUM' | 'LOW',
              geojson_geometry: leafletLayerToGeoJSONPolygon(layer),
            },
            {
              onSuccess: () => {
                // Only remove the draft once the save is actually confirmed —
                // the real, saved version will appear via HazardZoneLayer.
                featureGroupRef.current?.removeLayer(layer);
              },
              onError: (error: Error) => {
                saveBtn.disabled = false;
                saveBtn.textContent = 'Save';
                errorEl.textContent = `Failed to save: ${error.message}. Try again.`;
                errorEl.classList.remove('hidden');
                // Draft stays on the map so nothing is silently lost.
              },
            }
          );
        });

        el.querySelector('.hz-delete')?.addEventListener('click', () => {
          featureGroupRef.current?.removeLayer(layer);
        });
      });
    };

    map.on(L.Draw.Event.CREATED, onDrawCreated);

    return () => {
      map.off(L.Draw.Event.CREATED, onDrawCreated);
      if (drawControlRef.current) {
        map.removeControl(drawControlRef.current);
        drawControlRef.current = null;
      }
      if (featureGroupRef.current) {
        map.removeLayer(featureGroupRef.current);
        featureGroupRef.current = null;
      }
    };
  }, [map, createZone]);

  return null;
}









// // ?? this one is for deployment, not for local dev, so it can be a different domain than the map tile server.


// 'use client';

// import { useEffect, useRef } from 'react';
// import { useMap } from 'react-leaflet';
// import L from 'leaflet';
// import 'leaflet-draw';
// import 'leaflet-draw/dist/leaflet.draw.css';
// import { useCreateHazardZone } from '@/hooks/mutations/useCreateHazardZone';
// import { leafletLayerToGeoJSONPolygon } from '@/lib/geo';

// // TODO: replace with the real logged-in admin's id once auth is wired to .NET
// const CURRENT_ADMIN_ID = 1;

// export function HazardDrawControl() {
//   const map = useMap();
//   const featureGroupRef = useRef<L.FeatureGroup | null>(null);
//   const drawControlRef = useRef<L.Control.Draw | null>(null);
//   const createZone = useCreateHazardZone();

//   useEffect(() => {
//     const injectHazardPattern = () => {
//       const svg = map.getContainer().querySelector('svg');
//       if (!svg || svg.querySelector('#hazardStripes')) return;
//       const ns = 'http://www.w3.org/2000/svg';
//       const defs = document.createElementNS(ns, 'defs');
//       defs.innerHTML = `
//         <pattern id="hazardStripes" width="10" height="10" patternTransform="rotate(45)" patternUnits="userSpaceOnUse">
//           <rect width="10" height="10" fill="#2a1210" fill-opacity="0.15"></rect>
//           <line x1="0" y1="0" x2="0" y2="10" stroke="#ef4444" stroke-width="6"></line>
//         </pattern>`;
//       svg.insertBefore(defs, svg.firstChild);
//     };
//     setTimeout(injectHazardPattern, 100);

//     if (!featureGroupRef.current) {
//       featureGroupRef.current = new L.FeatureGroup().addTo(map);
//     }

//     const hazardStyle = {
//       color: '#ef4444',
//       weight: 2,
//       dashArray: '6,4',
//       fillColor: 'url(#hazardStripes)',
//       fillOpacity: 0.55,
//     };

//     if (!drawControlRef.current) {
//       drawControlRef.current = new L.Control.Draw({
//         position: 'topleft',
//         draw: {
//           polyline: false,
//           polygon: false,
//           circle: false,
//           marker: false,
//           circlemarker: false,
//           rectangle: { shapeOptions: hazardStyle },
//         },
//         edit: false as unknown as L.Control.DrawConstructorOptions["edit"], // Disabled: this toolbar only ever pointed at the
//         // temporary draft featureGroup (empty after save), showing a
//         // confusing "No layers to edit" tooltip. Editing saved hazard
//         // zones is done by clicking the zone's polygon directly, handled
//         // in HazardZoneLayer.tsx — not through this toolbar.
//       });
//       map.addControl(drawControlRef.current);
//     }

//     const onDrawCreated = (e: any) => {
//       const layer = e.layer as L.Polygon;

//       const popupContent = `
//         <div class="flex flex-col gap-2 min-w-[180px] p-1">
//           <input type="text" class="hz-label bg-gray-50 border border-gray-200 text-gray-900 rounded px-2 py-1.5 text-xs outline-none focus:border-blue-500" placeholder="What happened here?">
//           <select class="hz-severity bg-gray-50 border border-gray-200 text-gray-900 rounded px-2 py-1.5 text-xs outline-none focus:border-blue-500">
//             <option value="HIGH">High severity</option>
//             <option value="MEDIUM" selected>Medium severity</option>
//             <option value="LOW">Low severity</option>
//           </select>
//           <p class="hz-error text-[11px] text-red-600 hidden"></p>
//           <div class="flex gap-2 mt-1">
//             <button class="hz-save flex-1 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded px-2 py-1 text-xs transition-colors">Save</button>
//             <button class="hz-delete px-2 py-1 text-xs text-red-600 hover:bg-red-50 font-medium rounded transition-colors">Cancel</button>
//           </div>
//         </div>
//       `;

//       layer.bindPopup(popupContent);
//       featureGroupRef.current?.addLayer(layer);
//       setTimeout(() => layer.openPopup(), 50);

//       layer.on('popupopen', (popupEvent: any) => {
//         const el = popupEvent.popup.getElement();
//         if (!el) return;

//         const saveBtn = el.querySelector('.hz-save') as HTMLButtonElement | null;
//         const errorEl = el.querySelector('.hz-error') as HTMLParagraphElement | null;

//         saveBtn?.addEventListener('click', () => {
//           const titleInput = el.querySelector('.hz-label') as HTMLInputElement;
//           const severitySelect = el.querySelector('.hz-severity') as HTMLSelectElement;

//           // Disable the button + clear any previous error while the request is in flight,
//           // so the admin gets feedback instead of the popup just sitting there.
//           saveBtn.disabled = true;
//           saveBtn.textContent = 'Saving...';
//           if (errorEl) {
//             errorEl.classList.add('hidden');
//             errorEl.textContent = '';
//           }

//           createZone.mutate(
//             {
//               admin_id: CURRENT_ADMIN_ID,
//               title: titleInput.value.trim() || 'Unnamed hazard',
//               severity: severitySelect.value as 'HIGH' | 'MEDIUM' | 'LOW',
//               geojson_geometry: leafletLayerToGeoJSONPolygon(layer),
//             },
//             {
//               // Only remove the local draft once the server has actually confirmed the save.
//               // The saved version renders via HazardZoneLayer once the list refetches.
//               onSuccess: () => {
//                 layer.closePopup();
//                 featureGroupRef.current?.removeLayer(layer);
//               },
//               // On failure, keep the shape on the map so the admin can see it and retry —
//               // don't silently discard their drawing.
//               onError: (err: any) => {
//                 saveBtn.disabled = false;
//                 saveBtn.textContent = 'Save';
//                 const message =
//                   err?.response?.data?.detail ||
//                   err?.message ||
//                   'Could not save hazard zone. Check your connection and try again.';
//                 if (errorEl) {
//                   errorEl.textContent = message;
//                   errorEl.classList.remove('hidden');
//                 } else {
//                   alert(message);
//                 }
//                 console.error('Hazard zone save failed:', err);
//               },
//             }
//           );
//         });

//         el.querySelector('.hz-delete')?.addEventListener('click', () => {
//           featureGroupRef.current?.removeLayer(layer);
//         });
//       });
//     };

//     map.on(L.Draw.Event.CREATED, onDrawCreated);

//     return () => {
//       map.off(L.Draw.Event.CREATED, onDrawCreated);
//       if (drawControlRef.current) {
//         map.removeControl(drawControlRef.current);
//         drawControlRef.current = null;
//       }
//       if (featureGroupRef.current) {
//         map.removeLayer(featureGroupRef.current);
//         featureGroupRef.current = null;
//       }
//     };
//   }, [map, createZone]);

//   return null;
// }