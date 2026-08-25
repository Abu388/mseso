process.env.NEXT_PUBLIC_USE_MOCK = 'true';

import { describe, it } from 'node:test';
import assert from 'node:assert';
import {
  fetchGroupChats,
  fetchChatMessages,
  sendChatMessage,
  fetchBroadcastHistory,
  fetchScheduledDrafts,
  saveDraft,
  sendMessage,
  deleteScheduledDraft,
} from '../services/api/communication';
import { createMessageSchema } from '../hooks/mutations/useCreateMessage';
import { mockMessageTemplates } from '../services/mock/communication.mock';
import type { CreateMessageFormValues } from '../types/communication';

// ----------------------------------------------------
// TEST SUITE: Communication Center Module Integration
// ----------------------------------------------------

describe('Communication Center Module - Automated Test Suite', () => {
  
  // ----------------------------------------------------
  // TEST SUITE 1: Group Chat Channels & Active Messaging
  // ----------------------------------------------------
  describe('1. Group Chat Channels & Real-Time Messaging APIs', () => {
    it('TC-COM-01: Should fetch group chat channels and validate item structure', async () => {
      const channels = await fetchGroupChats();

      assert.ok(Array.isArray(channels), 'Should return an array of group chat channels');
      assert.ok(channels.length >= 5, 'Should contain baseline seeded group channels');

      const firstChannel = channels[0];
      assert.ok(firstChannel.id);
      assert.ok(firstChannel.groupCategory);
      assert.ok(firstChannel.title);
      assert.ok(firstChannel.lastMessageSnippet);
      assert.ok(firstChannel.avatarInitials);
      assert.ok(firstChannel.timestamp);
    });

    it('TC-COM-02: Should fetch message thread history for active chat channel', async () => {
      const messages = await fetchChatMessages('chat-1');

      assert.ok(Array.isArray(messages));
      assert.ok(messages.length > 0, 'chat-1 should contain default seeded conversation messages');

      const msg = messages[0];
      assert.strictEqual(msg.chatId, 'chat-1');
      assert.ok(msg.senderName);
      assert.ok(msg.content);
      assert.ok(msg.timestamp);
      assert.strictEqual(typeof msg.isMe, 'boolean');
    });

    it('TC-COM-03: Should post new message to group chat channel thread', async () => {
      const content = 'Command Desk: Confirming receipt of Sector 4 patrol report.';
      const newMsg = await sendChatMessage('chat-1', content);

      assert.ok(newMsg);
      assert.ok(newMsg.id);
      assert.strictEqual(newMsg.chatId, 'chat-1');
      assert.strictEqual(newMsg.content, content);
      assert.strictEqual(newMsg.isMe, true);
      assert.strictEqual(newMsg.senderAvatar, 'CO');
    });
  });

  // ----------------------------------------------------
  // TEST SUITE 2: Message Broadcast & Dispatch Workflow
  // ----------------------------------------------------
  describe('2. Broadcast Creation & Multi-Channel Dispatch', () => {
    it('TC-COM-04: Should dispatch mass broadcast message and return tracking ID', async () => {
      const broadcastPayload: CreateMessageFormValues = {
        messageType: 'Mass Message',
        location: 'Addis HQ',
        department: 'Security',
        title: 'SECURITY NOTICE: Perimeter Fence Inspection Scheduled',
        priority: 'High',
        content: 'Field security teams will conduct perimeter sensor testing between 14:00 and 16:00.',
        deliveryChannels: ['SMS', 'Push', 'Email'],
        recipients: [
          { id: 's-1', name: 'Ava Johnson', initials: 'AJ', type: 'individual' },
          { id: 't-2', name: 'Addis HQ Security', initials: 'AH', type: 'team' },
        ],
      };

      const response = await sendMessage(broadcastPayload);

      assert.ok(response);
      assert.strictEqual(response.success, true);
      assert.ok(response.messageId);
      assert.ok(response.messageId.startsWith('MSG-'));
      assert.ok(response.timestamp);
    });

    it('TC-COM-05: Should verify preset operational message templates', () => {
      assert.ok(Array.isArray(mockMessageTemplates));
      assert.strictEqual(mockMessageTemplates.length, 4, 'Should provide 4 default preset templates');

      const lockdownTmpl = mockMessageTemplates.find((t) => t.id === 'tmpl-1');
      assert.ok(lockdownTmpl);
      assert.strictEqual(lockdownTmpl.priority, 'Critical');
      assert.strictEqual(lockdownTmpl.messageType, 'Mass Message');
      assert.deepStrictEqual(lockdownTmpl.deliveryChannels, ['SMS', 'Push', 'Voice', 'Email']);
    });
  });

  // ----------------------------------------------------
  // TEST SUITE 3: Broadcast History & Analytics
  // ----------------------------------------------------
  describe('3. Broadcast History & Delivery Metrics', () => {
    it('TC-COM-06: Should fetch sent broadcast history and recipient delivery counts', async () => {
      const history = await fetchBroadcastHistory();

      assert.ok(Array.isArray(history));
      assert.ok(history.length >= 3);

      const criticalAlert = history[0];
      assert.ok(criticalAlert.id);
      assert.ok(criticalAlert.title);
      assert.strictEqual(criticalAlert.priority, 'Critical');
      assert.ok(typeof criticalAlert.recipientCount === 'number');
      assert.ok(typeof criticalAlert.deliveredCount === 'number');
      assert.ok(typeof criticalAlert.readCount === 'number');
      assert.ok(Array.isArray(criticalAlert.recipientsDetail));

      const firstRecipient = criticalAlert.recipientsDetail![0];
      assert.ok(firstRecipient.name);
      assert.ok(firstRecipient.channel);
      assert.ok(firstRecipient.status);
    });
  });

  // ----------------------------------------------------
  // TEST SUITE 4: Scheduled Messages & Drafts
  // ----------------------------------------------------
  describe('4. Drafts & Scheduled Dispatches Management', () => {
    it('TC-COM-07: Should save broadcast payload as a draft record', async () => {
      const draftPayload: CreateMessageFormValues & { isDraft: boolean } = {
        messageType: 'Targeted Message',
        title: 'DRAFT: Access Road Clearance Notice',
        priority: 'Normal',
        content: 'Draft content regarding highway clearance for convoy movements.',
        deliveryChannels: ['Push', 'Email'],
        recipients: [{ id: 't-1', name: 'Jijiga Team', initials: 'JT', type: 'team' }],
        isDraft: true,
      };

      const saved = await saveDraft(draftPayload);

      assert.ok(saved);
      assert.ok(saved.id.startsWith('draft-'));
      assert.strictEqual(saved.isDraft, true);
      assert.strictEqual(saved.title, 'DRAFT: Access Road Clearance Notice');
      assert.strictEqual(saved.recipientCount, 1);
    });

    it('TC-COM-08: Should queue future broadcast dispatch with scheduled timestamp', async () => {
      const scheduledPayload: CreateMessageFormValues & { isDraft: boolean; scheduledFor: string } = {
        messageType: 'Mass Message',
        title: 'SCHEDULED: Monthly Fire Evacuation Announcement',
        priority: 'High',
        content: 'Monthly building evacuation drill scheduled for tomorrow at 09:00 AM.',
        deliveryChannels: ['SMS', 'Push', 'Email'],
        recipients: [{ id: 't-2', name: 'Addis HQ Security', initials: 'AH', type: 'team' }],
        isDraft: false,
        scheduledFor: '2026-09-01 at 09:00',
      };

      const scheduled = await saveDraft(scheduledPayload);

      assert.ok(scheduled);
      assert.ok(scheduled.id.startsWith('sched-'));
      assert.strictEqual(scheduled.isDraft, false);
      assert.strictEqual(scheduled.scheduledFor, '2026-09-01 at 09:00');
    });

    it('TC-COM-09: Should fetch scheduled drafts list and remove item', async () => {
      const items = await fetchScheduledDrafts();
      assert.ok(Array.isArray(items));
      assert.ok(items.length >= 2);

      const deleteRes = await deleteScheduledDraft(items[0].id);
      assert.strictEqual(deleteRes.success, true);
    });
  });

  // ----------------------------------------------------
  // TEST SUITE 5: Zod Input Validation & Emergency Override
  // ----------------------------------------------------
  describe('5. Zod Schema Validation & Emergency SOS', () => {
    it('TC-COM-10: Should reject invalid broadcast payload with short title, short content, and missing recipients', () => {
      const invalidPayload = {
        messageType: 'Mass Message',
        title: 'NO', // Min 3 chars
        priority: 'Normal',
        content: 'Test', // Min 5 chars
        deliveryChannels: [], // Min 1 channel
        recipients: [], // Min 1 recipient
      };

      const result = createMessageSchema.safeParse(invalidPayload);
      assert.strictEqual(result.success, false);

      if (!result.success) {
        const errors = result.error.errors.map((e) => e.message);
        assert.ok(errors.some((msg) => msg.includes('Message title is required')));
        assert.ok(errors.some((msg) => msg.includes('Message content is required')));
        assert.ok(errors.some((msg) => msg.includes('Select at least one delivery channel')));
        assert.ok(errors.some((msg) => msg.includes('Select at least one recipient')));
      }
    });

    it('TC-COM-11: Should pass Zod validation for valid broadcast creation payload', () => {
      const validPayload = {
        messageType: 'Mass Message',
        title: 'Emergency Facility Lockdown',
        priority: 'Critical',
        content: 'Immediate lockdown initiated. Stand by for guard clearance.',
        deliveryChannels: ['SMS', 'Push', 'Voice', 'Email'],
        recipients: [{ id: 's-1', name: 'Ava Johnson', type: 'individual' }],
      };

      const result = createMessageSchema.safeParse(validPayload);
      assert.strictEqual(result.success, true);
    });

    it('TC-COM-12: Should validate Emergency SOS override payload parameters', () => {
      const emergencySosPayload = {
        messageType: 'Mass Message',
        title: 'EMERGENCY SOS: Immediate Facility Lockdown Initiated',
        priority: 'Critical',
        content: 'CRITICAL SECURITY BREACH: Main entrance gate compromised. Lock down all wings.',
        deliveryChannels: ['SMS', 'Push', 'Voice', 'Email'],
        recipients: [{ id: 't-2', name: 'Addis HQ Security', type: 'team' }],
      };

      const result = createMessageSchema.safeParse(emergencySosPayload);
      assert.strictEqual(result.success, true);
      if (result.success) {
        assert.strictEqual(result.data.priority, 'Critical');
        assert.strictEqual(result.data.deliveryChannels.length, 4);
      }
    });
  });
});
