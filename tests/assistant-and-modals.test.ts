process.env.NEXT_PUBLIC_USE_MOCK = 'true';

import { describe, it } from 'node:test';
import assert from 'node:assert';
import { getAssistantResponse } from '../services/mock/assistant.mock';
import { reportBugSchema } from '../schemas/bug-report.schema';
import { requestDemoSchema } from '../schemas/demo.schema';
import { contactUsSchema } from '../schemas/contact.schema';

describe('Mseso AI Assistant & Form Schemas Test Suite', () => {

  describe('1. Mseso AI Assistant Service', () => {
    it('TC-AST-01: Should return accurate platform response for "what does mseso do"', async () => {
      const response = await getAssistantResponse('What does Mseso do?');
      assert.ok(response.includes('operational safety and access platform'));
    });

    it('TC-AST-02: Should return safe routes info for "safe routes"', async () => {
      const response = await getAssistantResponse('How do safe routes work?');
      assert.ok(response.includes('risk feeds, checkpoint status, and geo-fence alerts'));
    });

    it('TC-AST-03: Should return demo guidance for "demo"', async () => {
      const response = await getAssistantResponse('How can I request a demo?');
      assert.ok(response.includes("Request Demo' page"));
    });

    it('TC-AST-04: Should return default fallback response for unknown inquiries', async () => {
      const response = await getAssistantResponse('What is the weather today?');
      assert.ok(response.includes('Mseso unifies alerting, route management'));
    });
  });

  describe('2. Report Bug Zod Schema Validation', () => {
    it('TC-BUG-01: Should pass valid bug report payload', () => {
      const result = reportBugSchema.safeParse({
        summary: 'Map tiles not loading on Safari',
        stepsToReproduce: '1. Open map on iOS Safari\n2. Zoom to Bahir Dar region',
        severity: 'High',
        expectedBehavior: 'Map tiles render smoothly',
        actualBehavior: 'Blank white grid appears'
      });
      assert.strictEqual(result.success, true);
    });

    it('TC-BUG-02: Should fail invalid bug report payload with short summary', () => {
      const result = reportBugSchema.safeParse({
        summary: 'No',
        stepsToReproduce: 'Step',
        severity: 'Medium',
        expectedBehavior: 'Good',
        actualBehavior: 'Bad'
      });
      assert.strictEqual(result.success, false);
    });
  });

  describe('3. Request Demo Zod Schema Validation', () => {
    it('TC-DMO-01: Should pass valid demo request payload', () => {
      const result = requestDemoSchema.safeParse({
        firstName: 'Sina',
        lastName: 'Abdu',
        workEmail: 'sina.abdu@ngo-safety.org',
        organization: 'Humanitarian Safety Initiative',
        staffCount: '201–1,000',
        message: 'We require a 30-minute walkthrough for safe route planning.'
      });
      assert.strictEqual(result.success, true);
    });

    it('TC-DMO-02: Should fail invalid email format in demo request', () => {
      const result = requestDemoSchema.safeParse({
        firstName: 'Sina',
        lastName: 'Abdu',
        workEmail: 'invalid-email',
        organization: 'Humanitarian Safety Initiative',
        staffCount: '201–1,000',
        message: 'We require a 30-minute walkthrough.'
      });
      assert.strictEqual(result.success, false);
    });
  });

  describe('4. Contact Us Zod Schema Validation', () => {
    it('TC-CNT-01: Should pass valid contact payload', () => {
      const result = contactUsSchema.safeParse({
        fullName: 'Abebe Bikila',
        phoneNumber: '+251911223344',
        email: 'abebe.b@humanitarian-link.org',
        companyName: 'Humanitarian Link Ethiopia',
        message: 'We would like to discuss platform licensing.'
      });
      assert.strictEqual(result.success, true);
    });
  });

});
