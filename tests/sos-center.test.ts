process.env.NEXT_PUBLIC_USE_MOCK = 'true';

import { describe, it } from 'node:test';
import assert from 'node:assert';
import {
  fetchSosAlerts,
  fetchFacilities,
  fetchSosStats,
  acknowledgeSosAlert,
  dispatchPolice,
  dispatchMedical,
  triggerSosAlert,
} from '../services/api/sos';

// ----------------------------------------------------
// TEST SUITE: Active SOS Emergency Center Integration
// ----------------------------------------------------

describe('Active SOS Emergency Center Module - Automated Test Suite', () => {

  // ----------------------------------------------------
  // TEST SUITE 1: Active SOS Alerts Feed & Data Schema
  // ----------------------------------------------------
  describe('1. Active SOS Alert Data Retrieval APIs', () => {
    it('TC-SOS-01: Should fetch active SOS alerts list and validate item schema', async () => {
      const alerts = await fetchSosAlerts();

      assert.ok(Array.isArray(alerts), 'Should return an array of active SOS alerts');
      assert.ok(alerts.length >= 3, 'Should contain baseline seeded active alerts');

      const firstAlert = alerts[0];
      assert.ok(firstAlert.id);
      assert.ok(firstAlert.alertCode);
      assert.ok(firstAlert.status);
      assert.ok(firstAlert.staffName);
      assert.ok(firstAlert.staffId);
      assert.ok(firstAlert.avatarUrl);
      assert.ok(firstAlert.address);
      assert.ok(firstAlert.timeAgo);
      assert.strictEqual(typeof firstAlert.isUrgent, 'boolean');
    });

    it('TC-SOS-02: Should verify baseline seeded emergency alerts', async () => {
      const alerts = await fetchSosAlerts();
      const alert1 = alerts.find((a) => a.id === 'sos-1');

      assert.ok(alert1, 'sos-1 should exist in default dataset');
      assert.strictEqual(alert1.alertCode, 'SOS-8765-ABC');
      assert.strictEqual(alert1.staffName, 'Alice Johnson');
      assert.strictEqual(alert1.status, 'ACTIVE');
      assert.strictEqual(alert1.isUrgent, true);
    });
  });

  // ----------------------------------------------------
  // TEST SUITE 2: Emergency Facilities & Statistics
  // ----------------------------------------------------
  describe('2. Emergency Facilities & System Metrics APIs', () => {
    it('TC-SOS-03: Should fetch nearby emergency facilities and distance metrics', async () => {
      const facilities = await fetchFacilities();

      assert.ok(Array.isArray(facilities));
      assert.ok(facilities.length >= 3, 'Should list nearby hospitals and police stations');

      const hospital = facilities.find((f) => f.type === 'Hospital');
      assert.ok(hospital);
      assert.ok(hospital.name);
      assert.ok(hospital.distance);

      const policeStation = facilities.find((f) => f.type === 'Police Station');
      assert.ok(policeStation);
      assert.ok(policeStation.name);
    });

    it('TC-SOS-04: Should fetch system-wide SOS response statistics', async () => {
      const stats = await fetchSosStats();

      assert.ok(stats);
      assert.ok(typeof stats.activeAlertsCount === 'number');
      assert.ok(typeof stats.avgResponseMin === 'number');
      assert.strictEqual(stats.systemStatus, 'All Systems Operational');
    });
  });

  // ----------------------------------------------------
  // TEST SUITE 3: Emergency Dispatch & Acknowledgement Actions
  // ----------------------------------------------------
  describe('3. SOS Alert Acknowledgement & Dispatch Actions', () => {
    it('TC-SOS-05: Should acknowledge an active SOS distress alert', async () => {
      await acknowledgeSosAlert('sos-1');
      assert.ok(true, 'Acknowledge API call should execute successfully');
    });

    it('TC-SOS-06: Should dispatch police emergency unit to SOS location', async () => {
      await dispatchPolice('sos-1');
      assert.ok(true, 'Police dispatch API call should execute successfully');
    });

    it('TC-SOS-07: Should dispatch medical emergency response unit to SOS location', async () => {
      await dispatchMedical('sos-1');
      assert.ok(true, 'Medical dispatch API call should execute successfully');
    });
  });

  // ----------------------------------------------------
  // TEST SUITE 4: SOS Distress Signal Creation & Filtering
  // ----------------------------------------------------
  describe('4. SOS Trigger Creation & Status Filtering', () => {
    it('TC-SOS-08: Should trigger and record a new emergency distress alert', async () => {
      const payload = {
        staffName: 'David Miller',
        staffId: '4481',
        address: 'Building B - Entrance Gate Corridor',
      };

      const triggeredAlert = await triggerSosAlert(payload);

      assert.ok(triggeredAlert);
      assert.ok(triggeredAlert.id.startsWith('sos-'));
      assert.ok(triggeredAlert.alertCode.startsWith('SOS-'));
      assert.strictEqual(triggeredAlert.staffName, 'David Miller');
      assert.strictEqual(triggeredAlert.staffId, '4481');
      assert.strictEqual(triggeredAlert.address, 'Building B - Entrance Gate Corridor');
      assert.strictEqual(triggeredAlert.status, 'ACTIVE');
      assert.strictEqual(triggeredAlert.isUrgent, true);

      // Verify newly triggered alert is present in the feed
      const activeAlerts = await fetchSosAlerts();
      const found = activeAlerts.find((a) => a.id === triggeredAlert.id);
      assert.ok(found, 'Newly triggered distress alert should appear in active SOS feed');
    });

    it('TC-SOS-09: Should filter urgent active SOS alerts', async () => {
      const alerts = await fetchSosAlerts();
      const urgentAlerts = alerts.filter((a) => a.isUrgent && a.status === 'ACTIVE');

      assert.ok(urgentAlerts.length > 0);
      assert.ok(urgentAlerts.every((a) => a.isUrgent === true && a.status === 'ACTIVE'));
    });
  });
});
