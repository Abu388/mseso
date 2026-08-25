process.env.NEXT_PUBLIC_USE_MOCK = 'true';

import { describe, it } from 'node:test';
import assert from 'node:assert';
import {
  fetchSupportDataApi,
  createSupportTicketApi,
  replySupportTicketApi,
  bulkUpdateTicketStatusApi,
  fetchSupportActivityLogsApi,
  fetchFaqDataApi,
  createFaqApi,
  updateFaqApi,
  deleteFaqApi,
  bulkUpdateFaqStatusApi,
  bulkDeleteFaqsApi,
  fetchKnowledgeBaseDataApi,
  createKbArticleApi,
  submitKbFeedbackApi,
  deleteKbArticleApi,
  fetchReportedBugsApi,
  createBugApi,
  updateBugApi,
  addBugNoteApi,
  deleteBugApi,
  fetchContactMessagesApi,
  updateContactScoreApi,
  replyContactMessageApi,
  convertContactToTicketApi,
} from '../services/api/support';

// ----------------------------------------------------
// TEST SUITE: Customer Support & System Control Center
// ----------------------------------------------------

describe('Customer Support & System Control Module - Automated Test Suite', () => {

  // ----------------------------------------------------
  // TEST SUITE 1: Support Tickets & Audit Activity Logs
  // ----------------------------------------------------
  describe('1. Support Tickets & Audit Activity Logs APIs', () => {
    it('TC-SUP-01: Should fetch support tickets and validate schema compliance', async () => {
      const data = await fetchSupportDataApi();

      assert.ok(data);
      assert.ok(Array.isArray(data.tickets), 'Tickets should be an array');
      assert.ok(data.tickets.length >= 5, 'Should contain baseline seeded support tickets');

      const ticket = data.tickets[0];
      assert.ok(ticket.id);
      assert.ok(ticket.ticketCode);
      assert.ok(ticket.title);
      assert.ok(ticket.requesterName);
      assert.ok(ticket.requesterEmail);
      assert.ok(ticket.category);
      assert.ok(ticket.priority);
      assert.ok(ticket.status);
    });

    it('TC-SUP-02: Should create a new support ticket request', async () => {
      const newTicket = await createSupportTicketApi({
        title: 'GPS tracking offset on Mobile App',
        requesterName: 'Michael Vance',
        requesterEmail: 'm.vance@logistics.com',
        category: 'Technical Issue',
        priority: 'High',
        description: 'Location tracking shows 200m offset during active trips.',
      });

      assert.ok(newTicket);
      assert.ok(newTicket.id.startsWith('sup-'));
      assert.ok(newTicket.ticketCode.startsWith('SUP-'));
      assert.strictEqual(newTicket.title, 'GPS tracking offset on Mobile App');
      assert.strictEqual(newTicket.requesterName, 'Michael Vance');
      assert.strictEqual(newTicket.status, 'Open');
      assert.strictEqual(newTicket.assignedTo, 'Unassigned');
    });

    it('TC-SUP-03: Should post agent reply to ticket thread and update status', async () => {
      const updatedTicket = await replySupportTicketApi(
        't-1',
        'We are investigating the permission policy on your account.',
        'In progress'
      );

      assert.ok(updatedTicket);
      assert.strictEqual(updatedTicket.status, 'In progress');
      assert.ok(updatedTicket.messages && updatedTicket.messages.length >= 2);
      const lastMsg = updatedTicket.messages[updatedTicket.messages.length - 1];
      assert.strictEqual(lastMsg.senderName, 'You (Support Agent)');
      assert.strictEqual(lastMsg.content, 'We are investigating the permission policy on your account.');
    });

    it('TC-SUP-04: Should perform bulk status updates on multiple selected tickets', async () => {
      const result = await bulkUpdateTicketStatusApi(['t-1', 't-4'], 'Resolved');

      assert.ok(result);
      assert.strictEqual(result.updatedCount, 2);

      const supportData = await fetchSupportDataApi();
      const ticket1 = supportData.tickets.find((t) => t.id === 't-1');
      assert.strictEqual(ticket1?.status, 'Resolved');
    });

    it('TC-SUP-05: Should fetch support system audit activity logs', async () => {
      const logs = await fetchSupportActivityLogsApi();

      assert.ok(Array.isArray(logs));
      assert.ok(logs.length >= 2);
      assert.ok(logs[0].id);
      assert.ok(logs[0].event);
      assert.ok(logs[0].user);
    });
  });

  // ----------------------------------------------------
  // TEST SUITE 2: FAQ Control Center
  // ----------------------------------------------------
  describe('2. FAQ Control Center APIs & Bulk Operations', () => {
    it('TC-SUP-06: Should fetch FAQ records and summary count metrics', async () => {
      const faqData = await fetchFaqDataApi();

      assert.ok(faqData);
      assert.ok(faqData.metrics);
      assert.strictEqual(typeof faqData.metrics.publishedCount, 'number');
      assert.strictEqual(typeof faqData.metrics.unpublishedCount, 'number');
      assert.strictEqual(typeof faqData.metrics.draftCount, 'number');
      assert.ok(Array.isArray(faqData.faqs));
      assert.ok(faqData.faqs.length >= 7);
    });

    it('TC-SUP-07: Should create, edit, and delete an FAQ record', async () => {
      // 1. Create
      const createdFaq = await createFaqApi({
        question: 'What payment methods are supported?',
        answer: 'We accept corporate credit cards, ACH transfers, and wire billing.',
        category: 'Billing',
        status: 'Published',
      });
      assert.ok(createdFaq.id);
      assert.strictEqual(createdFaq.question, 'What payment methods are supported?');

      // 2. Update
      const updatedFaq = await updateFaqApi(createdFaq.id, {
        answer: 'Updated answer: Corporate credit cards and wire billing supported.',
      });
      assert.strictEqual(updatedFaq.answer, 'Updated answer: Corporate credit cards and wire billing supported.');

      // 3. Delete
      await deleteFaqApi(createdFaq.id);
      const faqDataAfterDelete = await fetchFaqDataApi();
      const found = faqDataAfterDelete.faqs.find((f) => f.id === createdFaq.id);
      assert.strictEqual(found, undefined, 'Deleted FAQ should not exist in list');
    });

    it('TC-SUP-08: Should perform bulk status updates and bulk deletion on FAQ records', async () => {
      // Bulk Status Update
      await bulkUpdateFaqStatusApi(['faq-103', 'faq-104'], 'Published');
      let faqData = await fetchFaqDataApi();
      const faq103 = faqData.faqs.find((f) => f.id === 'faq-103');
      assert.strictEqual(faq103?.status, 'Published');

      // Bulk Delete
      await bulkDeleteFaqsApi(['faq-105']);
      faqData = await fetchFaqDataApi();
      const faq105 = faqData.faqs.find((f) => f.id === 'faq-105');
      assert.strictEqual(faq105, undefined, 'Bulk deleted FAQ should be removed');
    });
  });

  // ----------------------------------------------------
  // TEST SUITE 3: Knowledge Base Guides & Feedback
  // ----------------------------------------------------
  describe('3. Knowledge Base Guides & Article Rating APIs', () => {
    it('TC-SUP-09: Should fetch published Knowledge Base guide articles', async () => {
      const kbData = await fetchKnowledgeBaseDataApi();

      assert.ok(kbData);
      assert.ok(Array.isArray(kbData.steps));
      assert.ok(Array.isArray(kbData.articles));
      assert.ok(kbData.articles.length >= 5);

      const article1 = kbData.articles.find((a) => a.id === 'kb-art-1');
      assert.ok(article1);
      assert.strictEqual(article1.articleCode, 'KB-101');
      assert.strictEqual(article1.title, 'Troubleshooting Common Issues');
    });

    it('TC-SUP-10: Should create new KB article guide and submit helpfulness rating feedback', async () => {
      const newGuide = await createKbArticleApi(
        'Configuring Single Sign-On (SSO) with SAML 2.0',
        'Security',
        'Step 1: Obtain Metadata XML from Identity Provider...',
        'Published'
      );
      assert.ok(newGuide.id);
      assert.strictEqual(newGuide.title, 'Configuring Single Sign-On (SSO) with SAML 2.0');

      const feedbackRes = await submitKbFeedbackApi('kb-art-1', true);
      assert.ok(feedbackRes);
      assert.ok(typeof feedbackRes.helpfulRating === 'number');
    });
  });

  // ----------------------------------------------------
  // TEST SUITE 4: Reported Bugs Triage Queue
  // ----------------------------------------------------
  describe('4. Reported Bugs Triage Queue & Internal Notes APIs', () => {
    it('TC-SUP-11: Should fetch reported bugs triage queue and validate severity levels', async () => {
      const bugs = await fetchReportedBugsApi();

      assert.ok(Array.isArray(bugs));
      assert.ok(bugs.length >= 4);

      const criticalBug = bugs.find((b) => b.severity === 'Critical');
      assert.ok(criticalBug);
      assert.strictEqual(criticalBug.id, 'bug-3');
    });

    it('TC-SUP-12: Should submit new bug and post internal developer note', async () => {
      const newBug = await createBugApi(
        'FCM push notifications delayed by 5+ mins',
        'High',
        'Payload delivery delayed during peak queue traffic.'
      );
      assert.ok(newBug.id);
      assert.ok(newBug.bugCode.startsWith('BUG-'));
      assert.strictEqual(newBug.severity, 'High');

      const updatedBug = await updateBugApi(newBug.id, { status: 'In Progress', assignedTo: 'Jordan Lee' });
      assert.strictEqual(updatedBug.status, 'In Progress');
      assert.strictEqual(updatedBug.assignedTo, 'Jordan Lee');

      const note = await addBugNoteApi(newBug.id, 'Hotfix deployed to staging environment for verification.');
      assert.ok(note.id);
      assert.strictEqual(note.text, 'Hotfix deployed to staging environment for verification.');
    });
  });

  // ----------------------------------------------------
  // TEST SUITE 5: Contact Us Form Messages & Lead Scoring
  // ----------------------------------------------------
  describe('5. Web Contact Form Messages & Lead Scoring APIs', () => {
    it('TC-SUP-13: Should fetch public contact form inquiries and update lead scores', async () => {
      const messages = await fetchContactMessagesApi();

      assert.ok(Array.isArray(messages));
      assert.ok(messages.length >= 5);

      const highValueMsg = messages.find((m) => m.id === 'cm-1');
      assert.ok(highValueMsg);
      assert.strictEqual(highValueMsg.code, 'CM-1042');
      assert.strictEqual(highValueMsg.scoreCategory, 'High Value');

      const updateRes = await updateContactScoreApi('cm-3', 95);
      assert.strictEqual(updateRes.score, 95);
      assert.strictEqual(updateRes.scoreCategory, 'High Value');
    });

    it('TC-SUP-14: Should reply to contact form submission and convert lead to support ticket', async () => {
      await replyContactMessageApi('cm-1', 'Thank you for reaching out Emily, we have upgraded your storage.');

      const ticket = await convertContactToTicketApi('cm-1');
      assert.ok(ticket);
      assert.ok(ticket.ticketCode.startsWith('SUP-'));
      assert.strictEqual(ticket.requesterName, 'Emily Johnson');
      assert.strictEqual(ticket.category, 'General Inquiry');
    });
  });
});
