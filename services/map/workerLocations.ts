import type L from "leaflet";
import { WORKER_LOCATIONS_URL, WS_LOCATIONS_URL } from "@/lib/map-config";
import type { WorkerLocationItem } from "@/types/workerLocation";

function getLeaflet(): typeof L | null {
  if (typeof window !== "undefined") {
    try {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      return require("leaflet");
    } catch {
      return null;
    }
  }
  return null;
}

export async function fetchWorkerLocations(): Promise<WorkerLocationItem[]> {
  const res = await fetch(WORKER_LOCATIONS_URL, {
    headers: {
      Accept: "application/json",
    },
  });

  if (!res.ok) {
    throw new Error(`Failed to fetch worker locations: ${res.statusText}`);
  }

  const data = await res.json();
  return Array.isArray(data) ? data : [];
}

export function getWorkerMarkerHtml(workerId: number, source: string): string {
  const isSelfReport = source === "SELF_REPORT";

  if (isSelfReport) {
    return `
      <div style="position: relative; width: 36px; height: 36px; display: flex; align-items: center; justify-content: center; cursor: pointer;">
        <div style="position: absolute; width: 30px; height: 30px; border-radius: 50%; background: rgba(239, 68, 68, 0.4); animation: workerPulseRing 1.8s cubic-bezier(0.2, 0.8, 0.2, 1) infinite;"></div>
        <div style="position: absolute; width: 22px; height: 22px; border-radius: 50%; background: rgba(239, 68, 68, 0.3); animation: workerPulseRing 1.8s cubic-bezier(0.2, 0.8, 0.2, 1) infinite 0.6s;"></div>
        <div style="
          position: relative;
          width: 28px;
          height: 28px;
          border-radius: 50%;
          background: linear-gradient(135deg, #ef4444, #b91c1c);
          border: 2.5px solid #ffffff;
          box-shadow: 0 3px 10px rgba(220, 38, 38, 0.5), 0 0 0 2px rgba(239, 68, 68, 0.4);
          display: flex;
          align-items: center;
          justify-content: center;
          color: #ffffff;
          font-size: 11px;
          font-weight: 800;
          font-family: system-ui, -apple-system, sans-serif;
          user-select: none;
        ">
          ${workerId}
        </div>
      </div>
    `;
  }

  return `
    <div style="
      width: 28px;
      height: 28px;
      border-radius: 50%;
      background: linear-gradient(135deg, #3b82f6, #1d4ed8);
      border: 2.5px solid #ffffff;
      box-shadow: 0 3px 8px rgba(37, 99, 235, 0.35), 0 0 0 2px rgba(59, 130, 246, 0.25);
      display: flex;
      align-items: center;
      justify-content: center;
      color: #ffffff;
      font-size: 11px;
      font-weight: 700;
      font-family: system-ui, -apple-system, sans-serif;
      cursor: pointer;
      user-select: none;
    ">
      ${workerId}
    </div>
  `;
}

export function createWorkerMarkerIcon(workerId: number, source: string): L.DivIcon {
  const isSelfReport = source === "SELF_REPORT";
  const size: [number, number] = isSelfReport ? [36, 36] : [30, 30];
  const anchor: [number, number] = isSelfReport ? [18, 18] : [15, 15];
  const popupAnchor: [number, number] = isSelfReport ? [0, -18] : [0, -15];
  const html = getWorkerMarkerHtml(workerId, source);

  const LInstance = getLeaflet();
  if (LInstance && typeof LInstance.divIcon === "function") {
    return LInstance.divIcon({
      className: "worker-marker-container",
      iconSize: size,
      iconAnchor: anchor,
      popupAnchor: popupAnchor,
      html,
    });
  }

  return {
    options: {
      className: "worker-marker-container",
      iconSize: size,
      iconAnchor: anchor,
      popupAnchor: popupAnchor,
      html,
    },
  } as unknown as L.DivIcon;
}

export function createWorkerPopupHtml(worker: WorkerLocationItem): string {
  const isSelfReport = worker.source === "SELF_REPORT";
  const badgeBg = isSelfReport ? "#fee2e2" : "#dbeafe";
  const badgeColor = isSelfReport ? "#b91c1c" : "#1e40af";
  const badgeBorder = isSelfReport ? "#fca5a5" : "#93c5fd";
  const statusLabel = isSelfReport
    ? "🚨 Distress / Self-Report"
    : worker.trip_id
    ? `Trip #${worker.trip_id} Active`
    : "Trip Active";
  const dotColor = isSelfReport ? "#ef4444" : "#3b82f6";
  const formattedUpdated = worker.updated_at
    ? new Date(worker.updated_at).toLocaleTimeString()
    : "Just now";
  const expiresText = worker.expires_at
    ? `<div style="font-size: 10px; color: #94a3b8; margin-top: 2px;">Expires: ${new Date(
        worker.expires_at
      ).toLocaleTimeString()}</div>`
    : "";

  return `
    <div style="padding: 6px 8px; min-width: 170px; font-family: system-ui, -apple-system, sans-serif; color: #1e293b;">
      <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 6px;">
        <div style="font-weight: 700; font-size: 13px; color: #0f172a; display: flex; align-items: center; gap: 6px;">
          <span style="display: inline-block; width: 8px; height: 8px; border-radius: 50%; background: ${dotColor};"></span>
          Worker #${worker.worker_id}
        </div>
      </div>
      <div style="display: inline-block; padding: 2px 7px; border-radius: 9999px; background: ${badgeBg}; color: ${badgeColor}; border: 1px solid ${badgeBorder}; font-size: 10px; font-weight: 700; margin-bottom: 8px;">
        ${statusLabel}
      </div>
      <div style="font-size: 11px; color: #64748b; line-height: 1.4;">
        <div><strong>Lat:</strong> ${Number(worker.latitude).toFixed(5)}</div>
        <div><strong>Lng:</strong> ${Number(worker.longitude).toFixed(5)}</div>
      </div>
      <div style="margin-top: 6px; padding-top: 6px; border-top: 1px solid #f1f5f9; font-size: 10px; color: #94a3b8;">
        Updated: ${formattedUpdated}
        ${expiresText}
      </div>
    </div>
  `;
}

export { WORKER_LOCATIONS_URL, WS_LOCATIONS_URL };
