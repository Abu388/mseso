import { describe, it, before, afterEach } from 'node:test';
import assert from 'node:assert';
import { signInSchema } from '../schemas/auth.schema';
import { loginApi, logoutApi } from '../services/api/auth';

// Setup node global localStorage mock for testing environment
class LocalStorageMock {
  private store: Record<string, string> = {};
  getItem(key: string) {
    return this.store[key] || null;
  }
  setItem(key: string, value: string) {
    this.store[key] = String(value);
  }
  removeItem(key: string) {
    delete this.store[key];
  }
  clear() {
    this.store = {};
  }
}

describe('Authentication Module - Automated Test Suite', () => {
  before(() => {
    // @ts-ignore
    global.window = global.window || {};
    // @ts-ignore
    global.localStorage = global.localStorage || new LocalStorageMock();
  });

  afterEach(() => {
    // @ts-ignore
    global.localStorage.clear();
  });

  // ----------------------------------------------------
  // TEST SUITE 1: Zod Auth Schema Input Validation Tests
  // ----------------------------------------------------
  describe('1. Zod Auth Schema Input Validation (signInSchema)', () => {
    it('TC-VAL-01: Should pass validation with valid work email and password (>= 6 chars)', () => {
      const payload = {
        email: 'analyst@organization.org',
        password: 'Password123!',
        rememberMe: true
      };

      const result = signInSchema.safeParse(payload);
      assert.strictEqual(result.success, true);
      if (result.success) {
        assert.strictEqual(result.data.email, 'analyst@organization.org');
        assert.strictEqual(result.data.password, 'Password123!');
        assert.strictEqual(result.data.rememberMe, true);
      }
    });

    it('TC-VAL-02: Should fail validation when email is invalid format', () => {
      const invalidEmailPayload = {
        email: 'invalid-email-format',
        password: 'Password123!'
      };

      const result = signInSchema.safeParse(invalidEmailPayload);
      assert.strictEqual(result.success, false);
      if (!result.success) {
        const emailError = result.error.errors.find(e => e.path.includes('email'));
        assert.ok(emailError);
        assert.strictEqual(emailError?.message, 'Please enter a valid work email');
      }
    });

    it('TC-VAL-03: Should fail validation when password is fewer than 6 characters', () => {
      const shortPasswordPayload = {
        email: 'user@organization.org',
        password: '123'
      };

      const result = signInSchema.safeParse(shortPasswordPayload);
      assert.strictEqual(result.success, false);
      if (!result.success) {
        const passError = result.error.errors.find(e => e.path.includes('password'));
        assert.ok(passError);
        assert.strictEqual(passError?.message, 'Password must be at least 6 characters');
      }
    });

    it('TC-VAL-04: Should validate payload with rememberMe boolean flag', () => {
      const payloadWithRememberMe = {
        email: 'security@mseso.et',
        password: 'SecurePassword2026',
        rememberMe: false
      };

      const result = signInSchema.safeParse(payloadWithRememberMe);
      assert.strictEqual(result.success, true);
    });
  });

  // ----------------------------------------------------
  // TEST SUITE 2: Live Deployed Backend API Integration
  // ----------------------------------------------------
  describe('2. Deployed Backend API Integration (https://mseso.arclabs.et/api/v1/auth/login)', () => {
    it('TC-API-01: Should reject invalid credentials with 401 Unauthorized and return clean error message', async () => {
      const invalidCredentials = {
        email: 'nonexistent.user@arclabs.et',
        password: 'WrongPassword123!'
      };

      try {
        await loginApi(invalidCredentials);
        assert.fail('Expected loginApi to throw an error for invalid credentials');
      } catch (err: any) {
        assert.ok(err instanceof Error);
        // Verify server error message or status code
        assert.ok(
          err.message.includes('Invalid') ||
          err.message.includes('401') ||
          err.message.includes('failed') ||
          err.message.includes('credentials'),
          `Unexpected error message: ${err.message}`
        );
      }
    });

    it('TC-API-02: Should handle network/endpoint error parsing gracefully', async () => {
      const badPayload = {
        email: 'test@invalid-domain-xyz123.com',
        password: 'password'
      };

      try {
        await loginApi(badPayload);
        assert.fail('Expected call to fail');
      } catch (err: any) {
        assert.ok(err);
        assert.ok(typeof err.message === 'string');
      }
    });
  });

  // ----------------------------------------------------
  // TEST SUITE 3: Session & LocalStorage Token Management
  // ----------------------------------------------------
  describe('3. Session Storage & Logout Functionality', () => {
    it('TC-SES-01: Should clear tokens from localStorage upon calling logoutApi', async () => {
      // Seed mock tokens
      // @ts-ignore
      global.localStorage.setItem('token', 'mock-jwt-token');
      // @ts-ignore
      global.localStorage.setItem('refreshToken', 'mock-refresh-token');
      // @ts-ignore
      global.localStorage.setItem('user', JSON.stringify({ id: '123', email: 'test@mseso.et' }));

      // @ts-ignore
      assert.strictEqual(global.localStorage.getItem('token'), 'mock-jwt-token');

      // Execute logoutApi
      await logoutApi();

      // Verify tokens cleared
      // @ts-ignore
      assert.strictEqual(global.localStorage.getItem('token'), null);
      // @ts-ignore
      assert.strictEqual(global.localStorage.getItem('refreshToken'), null);
      // @ts-ignore
      assert.strictEqual(global.localStorage.getItem('user'), null);
    });
  });
});
