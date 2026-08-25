import { describe, it } from 'node:test';
import assert from 'node:assert';
import {
  createWorkerMarkerIcon,
  createWorkerPopupHtml,
} from '../services/map/workerLocations';
import type { WorkerLocationItem, WorkerLocationUpdateMessage } from '../types/workerLocation';

// ----------------------------------------------------
// TEST SUITE: Live Worker Locations Module
// ----------------------------------------------------

describe('Live Worker Locations Module - Automated Test Suite', () => {

  // ----------------------------------------------------
  // TEST SUITE 1: Marker Color & Styling Rules
  // ----------------------------------------------------
  describe('1. Marker Styling & Classification Rules', () => {
    it('TC-WL-01: TRIP source should produce a blue marker icon with correct dimensions', () => {
      const icon = createWorkerMarkerIcon(42, 'TRIP');
      assert.ok(icon, 'Icon should be created');
      const html = icon.options.html as string;
      assert.ok(typeof html === 'string', 'Icon HTML should be a string');
      assert.ok(html.includes('#3b82f6') || html.includes('#1d4ed8'), 'TRIP marker should contain blue color');
      assert.ok(html.includes('42'), 'Marker HTML should display the worker ID');
      assert.deepStrictEqual(icon.options.iconSize, [30, 30]);
    });

    it('TC-WL-02: SELF_REPORT source should produce a red pulsing marker icon', () => {
      const icon = createWorkerMarkerIcon(7, 'SELF_REPORT');
      assert.ok(icon, 'Icon should be created');
      const html = icon.options.html as string;
      assert.ok(typeof html === 'string', 'Icon HTML should be a string');
      assert.ok(html.includes('#ef4444') || html.includes('#b91c1c'), 'SELF_REPORT marker should contain red color');
      assert.ok(html.includes('workerPulseRing') || html.includes('pulse'), 'SELF_REPORT marker should have pulse animation');
      assert.ok(html.includes('7'), 'Marker HTML should display the worker ID');
      assert.deepStrictEqual(icon.options.iconSize, [36, 36]);
    });

    it('TC-WL-03: Defaults to TRIP blue marker when source is undefined or generic', () => {
      const icon = createWorkerMarkerIcon(99, 'UNKNOWN');
      const html = icon.options.html as string;
      assert.ok(html.includes('#3b82f6') || html.includes('#1d4ed8'), 'Should fallback to blue marker');
      assert.ok(html.includes('99'), 'Marker HTML should display worker ID 99');
    });
  });

  // ----------------------------------------------------
  // TEST SUITE 2: Popup Content Generation
  // ----------------------------------------------------
  describe('2. Worker Popup HTML Generation', () => {
    it('TC-WL-04: Should generate complete popup HTML for TRIP worker', () => {
      const worker: WorkerLocationItem = {
        worker_id: 101,
        latitude: 8.9806,
        longitude: 38.7578,
        source: 'TRIP',
        trip_id: 5,
        updated_at: '2026-08-24T00:00:00Z',
      };

      const popupHtml = createWorkerPopupHtml(worker);
      assert.ok(popupHtml.includes('Worker #101'), 'Should contain worker ID');
      assert.ok(popupHtml.includes('Trip #5 Active') || popupHtml.includes('Trip Active'), 'Should indicate trip status');
      assert.ok(popupHtml.includes('8.98060'), 'Should contain formatted latitude');
      assert.ok(popupHtml.includes('38.75780'), 'Should contain formatted longitude');
    });

    it('TC-WL-05: Should generate complete popup HTML for SELF_REPORT distress alert', () => {
      const worker: WorkerLocationItem = {
        worker_id: 202,
        latitude: 9.0222,
        longitude: 38.7468,
        source: 'SELF_REPORT',
        trip_id: null,
        expires_at: '2026-08-24T01:00:00Z',
        updated_at: '2026-08-24T00:15:00Z',
      };

      const popupHtml = createWorkerPopupHtml(worker);
      assert.ok(popupHtml.includes('Worker #202'), 'Should contain worker ID');
      assert.ok(popupHtml.includes('Self-Report') || popupHtml.includes('Distress'), 'Should indicate distress/self-report status');
      assert.ok(popupHtml.includes('9.02220'), 'Should contain formatted latitude');
      assert.ok(popupHtml.includes('38.74680'), 'Should contain formatted longitude');
      assert.ok(popupHtml.includes('Expires'), 'Should show expiration time when available');
    });
  });

  // ----------------------------------------------------
  // TEST SUITE 3: Client-Side Trip Filtering & Reconciliation
  // ----------------------------------------------------
  describe('3. Trip Filtering & Marker Reconciliation', () => {
    const mockAllLocations: WorkerLocationItem[] = [
      { worker_id: 1, latitude: 8.98, longitude: 38.79, source: 'TRIP', trip_id: 1 },
      { worker_id: 2, latitude: 9.01, longitude: 38.74, source: 'SELF_REPORT', trip_id: null },
      { worker_id: 3, latitude: 9.12, longitude: 38.80, source: 'TRIP', trip_id: 2 },
      { worker_id: 4, latitude: 8.85, longitude: 38.70, source: 'TRIP', trip_id: 1 },
    ];

    it('TC-WL-06: Should filter locations to only workers assigned to a specific trip', () => {
      const tripWorkerIds = [1, 4];
      const tripWorkerIdsSet = new Set(tripWorkerIds);

      const filtered = mockAllLocations.filter((loc) => tripWorkerIdsSet.has(loc.worker_id));
      assert.strictEqual(filtered.length, 2, 'Should only contain 2 assigned workers');
      assert.deepStrictEqual(filtered.map((w) => w.worker_id), [1, 4]);
    });

    it('TC-WL-07: Should ignore location updates for workers not assigned to the trip', () => {
      const tripWorkerIds = [1, 4];
      const tripWorkerIdsSet = new Set(tripWorkerIds);

      const incomingUpdate: WorkerLocationUpdateMessage = {
        event: 'LOCATION_UPDATE',
        worker_id: 3, // Assigned to trip 2, not trip 1
        latitude: 9.15,
        longitude: 38.82,
        source: 'TRIP',
      };

      const shouldPlot = tripWorkerIdsSet.has(incomingUpdate.worker_id);
      assert.strictEqual(shouldPlot, false, 'Should ignore update for unassigned worker');
    });

    it('TC-WL-08: Should accept location updates for workers assigned to the trip', () => {
      const tripWorkerIds = [1, 4];
      const tripWorkerIdsSet = new Set(tripWorkerIds);

      const incomingUpdate: WorkerLocationUpdateMessage = {
        event: 'LOCATION_UPDATE',
        worker_id: 1,
        latitude: 8.99,
        longitude: 38.80,
        source: 'TRIP',
      };

      const shouldPlot = tripWorkerIdsSet.has(incomingUpdate.worker_id);
      assert.strictEqual(shouldPlot, true, 'Should accept update for assigned worker');
    });

    it('TC-WL-09: Periodic reconciliation should remove expired/stale markers', () => {
      // Simulating markers currently on map: [1, 4]
      const currentTrackedMarkers = new Set([1, 4]);

      // Fresh server response has only worker 1 active (worker 4 expired)
      const freshLocations: WorkerLocationItem[] = [
        { worker_id: 1, latitude: 8.98, longitude: 38.79, source: 'TRIP' },
      ];
      const freshIds = new Set(freshLocations.map((l) => l.worker_id));

      const markersToRemove: number[] = [];
      currentTrackedMarkers.forEach((id) => {
        if (!freshIds.has(id)) {
          markersToRemove.push(id);
          currentTrackedMarkers.delete(id);
        }
      });

      assert.deepStrictEqual(markersToRemove, [4], 'Should identify worker 4 as expired and remove');
      assert.deepStrictEqual(Array.from(currentTrackedMarkers), [1], 'Only worker 1 should remain');
    });
  });
});
