process.env.NEXT_PUBLIC_USE_MOCK = 'true';

import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert';
import {
  fetchIncidentsApi,
  createIncidentApi,
  updateIncidentApi,
  deleteIncidentApi,
  resetLocalIncidentsStore,
  type CreateIncidentPayload,
  type UpdateIncidentPayload,
} from '../services/api/incidents';
import { createIncidentSchema } from '../hooks/mutations/useCreateIncident';

// ----------------------------------------------------
// TEST SUITE: Incident Management Module Integration
// ----------------------------------------------------

describe('Incident Management Module - Automated Test Suite', () => {
  beforeEach(() => {
    // Reset in-memory store before each test block if needed
    resetLocalIncidentsStore();
  });

  // ----------------------------------------------------
  // TEST SUITE 1: Incident Fetching & Schema Validation
  // ----------------------------------------------------
  describe('1. Incident Data Retrieval APIs', () => {
    it('TC-INC-01: Should fetch incident list and validate schema compliance', async () => {
      const incidents = await fetchIncidentsApi();

      assert.ok(Array.isArray(incidents), 'Result should be an array of incidents');
      assert.ok(incidents.length >= 5, 'Should contain baseline seeded incidents (INC-001 through INC-005)');

      const firstIncident = incidents[0];
      assert.ok(firstIncident.id, 'Incident should have an ID');
      assert.ok(firstIncident.date, 'Incident should have a date');
      assert.ok(firstIncident.time, 'Incident should have a time');
      assert.ok(firstIncident.type, 'Incident should have a type');
      assert.ok(firstIncident.severity, 'Incident should have a severity');
      assert.ok(firstIncident.location, 'Incident should have a location');
      assert.ok(firstIncident.description, 'Incident should have a description');
      assert.ok(firstIncident.status, 'Incident should have a status');
      assert.ok(firstIncident.lastUpdate, 'Incident should have a lastUpdate formatted timestamp');
    });

    it('TC-INC-02: Should verify baseline incident IDs and status values', async () => {
      const incidents = await fetchIncidentsApi();
      const inc001 = incidents.find((i) => i.id === 'INC-001');

      assert.ok(inc001, 'INC-001 should exist in default dataset');
      assert.strictEqual(inc001.type, 'Technical');
      assert.strictEqual(inc001.severity, 'Critical');
      assert.strictEqual(inc001.assignedTo, 'Alex Kim');
    });
  });

  // ----------------------------------------------------
  // TEST SUITE 2: Incident Creation
  // ----------------------------------------------------
  describe('2. Incident Creation Workflow', () => {
    it('TC-INC-03: Should create a new incident with status automatically set to "Open"', async () => {
      const newPayload: CreateIncidentPayload = {
        date: '2026-11-15',
        time: '10:30',
        location: 'Building A - Server Room 4',
        severity: 'Critical',
        type: 'Technical',
        description: 'Primary power supply fluctuation causing switch reboot',
      };

      const created = await createIncidentApi(newPayload);

      assert.ok(created, 'Created incident should be returned');
      assert.ok(created.id, 'New incident must have a server-assigned ID');
      assert.strictEqual(created.status, 'Open', 'Status must always be initialized to "Open"');
      assert.strictEqual(created.assignedTo, null, 'Newly created incident should be unassigned');
      assert.strictEqual(created.location, 'Building A - Server Room 4');
      assert.strictEqual(created.severity, 'Critical');
      assert.strictEqual(created.type, 'Technical');
      assert.ok(created.lastUpdate, 'Should generate lastUpdate timestamp');

      // Verify incident is retrievable via fetch API
      const incidents = await fetchIncidentsApi();
      const found = incidents.find((i) => i.id === created.id);
      assert.ok(found, 'Newly created incident should be present in fetch response');
    });
  });

  // ----------------------------------------------------
  // TEST SUITE 3: Incident Modification & Status Transition
  // ----------------------------------------------------
  describe('3. Incident Updates & Status Transitions', () => {
    it('TC-INC-04: Should update an incident status from Investigating to Resolved', async () => {
      const updatePayload: UpdateIncidentPayload = {
        id: 'INC-001',
        date: '2026-10-07',
        time: '14:15',
        type: 'Technical',
        severity: 'Critical',
        location: 'Web Portal',
        description: 'Discover page glitching when scrolled down on mobile devices',
        status: 'Resolved',
        assignedTo: 'Alex Kim',
        lastUpdate: 'Oct 30, 5:00 PM',
      };

      const updated = await updateIncidentApi(updatePayload);

      assert.ok(updated);
      assert.strictEqual(updated.id, 'INC-001');
      assert.strictEqual(updated.status, 'Resolved');
      assert.strictEqual(updated.lastUpdate, 'Oct 30, 5:00 PM');
    });

    it('TC-INC-05: Should edit incident description and severity level', async () => {
      const updatePayload: UpdateIncidentPayload = {
        id: 'INC-003',
        date: '2026-10-05',
        time: '16:00',
        type: 'Technical',
        severity: 'Critical',
        location: 'Checkout Flow - Stripe Gateway',
        description: 'Payment gateway timeout resulting in order failure #4092',
        status: 'Fixing',
        assignedTo: 'Jamie Chen',
        lastUpdate: 'Just now',
      };

      const updated = await updateIncidentApi(updatePayload);

      assert.ok(updated);
      assert.strictEqual(updated.severity, 'Critical');
      assert.strictEqual(updated.location, 'Checkout Flow - Stripe Gateway');
      assert.ok(updated.description.includes('#4092'));
    });
  });

  // ----------------------------------------------------
  // TEST SUITE 4: Filtering & Search Criteria
  // ----------------------------------------------------
  describe('4. Search & Multi-criteria Filtering', () => {
    it('TC-INC-06: Should filter incidents by status', async () => {
      const openIncidents = await fetchIncidentsApi({ status: 'Open' });
      assert.ok(openIncidents.every((i) => i.status === 'Open'));

      const investigatingIncidents = await fetchIncidentsApi({ status: 'Investigating' });
      assert.ok(investigatingIncidents.every((i) => i.status === 'Investigating'));
    });

    it('TC-INC-07: Should filter incidents by severity', async () => {
      const criticalIncidents = await fetchIncidentsApi({ severity: 'Critical' });
      assert.ok(criticalIncidents.length > 0);
      assert.ok(criticalIncidents.every((i) => i.severity === 'Critical'));
    });

    it('TC-INC-08: Should filter incidents by type', async () => {
      const safetyIncidents = await fetchIncidentsApi({ type: 'Safety' });
      assert.ok(safetyIncidents.length > 0);
      assert.ok(safetyIncidents.every((i) => i.type === 'Safety'));
    });

    it('TC-INC-09: Should search incidents by free-text query string', async () => {
      const searchResult = await fetchIncidentsApi({ search: 'Warehouse' });
      assert.ok(searchResult.length > 0);
      assert.ok(
        searchResult.every(
          (i) => i.location.includes('Warehouse') || i.description.includes('Warehouse')
        )
      );
    });
  });

  // ----------------------------------------------------
  // TEST SUITE 5: Incident Deletion
  // ----------------------------------------------------
  describe('5. Incident Deletion', () => {
    it('TC-INC-10: Should successfully soft-delete an existing incident', async () => {
      const deleteResult = await deleteIncidentApi('INC-002');
      assert.strictEqual(deleteResult.success, true);

      const incidents = await fetchIncidentsApi();
      const deleted = incidents.find((i) => i.id === 'INC-002');
      assert.strictEqual(deleted, undefined, 'Deleted incident INC-002 should no longer exist');
    });
  });

  // ----------------------------------------------------
  // TEST SUITE 6: Zod Schema Validation Rules
  // ----------------------------------------------------
  describe('6. Zod Validation Schema Compliance', () => {
    it('TC-INC-11: Should reject invalid incident payload with short location and short description', () => {
      const invalidPayload = {
        date: '2026-10-07',
        time: '14:00',
        location: 'A', // Min 3 chars required
        severity: 'Critical',
        type: 'Technical',
        description: 'Fail', // Min 5 chars required
      };

      const result = createIncidentSchema.safeParse(invalidPayload);
      assert.strictEqual(result.success, false);

      if (!result.success) {
        const errorMessages = result.error.errors.map((e) => e.message);
        assert.ok(errorMessages.some((msg) => msg.includes('Location must be at least 3 characters')));
        assert.ok(errorMessages.some((msg) => msg.includes('Description must be at least 5 characters')));
      }
    });

    it('TC-INC-12: Should pass Zod validation for valid incident payload', () => {
      const validPayload = {
        date: '2026-10-07',
        time: '14:00',
        location: 'HQ North Wing',
        severity: 'Major',
        type: 'Environmental',
        description: 'HVAC system malfunction in 3rd floor server room',
      };

      const result = createIncidentSchema.safeParse(validPayload);
      assert.strictEqual(result.success, true);
    });
  });

  // ----------------------------------------------------
  // TEST SUITE 7: Error & Edge Case Handling
  // ----------------------------------------------------
  describe('7. Error & Edge Case Handling', () => {
    it('TC-INC-13: Should throw error when updating a non-existent incident ID', async () => {
      const nonExistentPayload: UpdateIncidentPayload = {
        id: 'INC-999',
        date: '2026-10-07',
        time: '14:00',
        location: 'Test Location',
        severity: 'Low',
        type: 'Other',
        description: 'Test description content',
        status: 'Closed',
        assignedTo: null,
        lastUpdate: 'Oct 30, 4:00 PM',
      };

      await assert.rejects(
        async () => {
          await updateIncidentApi(nonExistentPayload);
        },
        (err: Error) => {
          assert.ok(err.message.includes('INC-999'));
          return true;
        }
      );
    });

    it('TC-INC-14: Should throw error when deleting a non-existent incident ID', async () => {
      await assert.rejects(
        async () => {
          await deleteIncidentApi('INC-999');
        },
        (err: Error) => {
          assert.ok(err.message.includes('INC-999'));
          return true;
        }
      );
    });
  });
});
