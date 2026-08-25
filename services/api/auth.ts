import { apiClient } from '@/lib/api';
import { SignInSchemaType } from '@/schemas/auth.schema';

export interface AuthUser {
  id: string;
  fullName: string;
  email: string;
  role: 'admin' | 'security_analyst' | 'field_staff' | string;
  isActive: boolean;
}

export interface AuthData {
  token: string;
  refreshToken: string;
  expiresIn: number;
  user: AuthUser;
}

export interface AuthLoginResponse {
  data: AuthData;
}

export interface RefreshTokenResponse {
  data: {
    token: string;
    expiresIn: number;
  };
}

export interface PasswordResetResponse {
  data: {
    success: boolean;
  };
}

/**
 * Authenticate with email and password via POST /auth/login
 */
export async function loginApi(credentials: SignInSchemaType): Promise<AuthData> {
  const response = await apiClient<AuthLoginResponse>('/auth/login', {
    method: 'POST',
    body: {
      email: credentials.email,
      password: credentials.password
    }
  });

  if (response?.data) {
    if (typeof window !== 'undefined') {
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('refreshToken', response.data.refreshToken);
      localStorage.setItem('user', JSON.stringify(response.data.user));
    }
    return response.data;
  }

  throw new Error('Invalid server response format.');
}

/**
 * Refresh an expired JWT via POST /auth/refresh
 */
export async function refreshTokenApi(refreshToken: string): Promise<RefreshTokenResponse['data']> {
  const response = await apiClient<RefreshTokenResponse>('/auth/refresh', {
    method: 'POST',
    body: { refreshToken }
  });

  if (response?.data) {
    if (typeof window !== 'undefined') {
      localStorage.setItem('token', response.data.token);
    }
    return response.data;
  }

  throw new Error('Failed to refresh token');
}

/**
 * Invalidate the current refresh token via POST /auth/logout
 */
export async function logoutApi(): Promise<void> {
  try {
    await apiClient<void>('/auth/logout', {
      method: 'POST'
    });
  } catch (error) {
    console.warn('Server logout response:', error instanceof Error ? error.message : error);
  } finally {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('token');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('user');
    }
  }
}

/**
 * Request password reset OTP email via POST /auth/password-reset/request
 */
export async function requestPasswordResetApi(email: string): Promise<boolean> {
  const response = await apiClient<PasswordResetResponse>('/auth/password-reset/request', {
    method: 'POST',
    body: { email }
  });
  return response?.data?.success ?? false;
}

/**
 * Validate password reset OTP via POST /auth/password-reset/validate
 */
export async function validatePasswordResetApi(email: string, otp: string): Promise<boolean> {
  const response = await apiClient<PasswordResetResponse>('/auth/password-reset/validate', {
    method: 'POST',
    body: { email, otp }
  });
  return response?.data?.success ?? false;
}

/**
 * Reset password with valid OTP via POST /auth/password-reset/confirm
 */
export async function confirmPasswordResetApi(email: string, otp: string, password: string): Promise<boolean> {
  const response = await apiClient<PasswordResetResponse>('/auth/password-reset/confirm', {
    method: 'POST',
    body: { email, otp, password }
  });
  return response?.data?.success ?? false;
}

/**
 * Send activation email with set-password link to newly created user via POST /auth/activation/send
 */
/**
 * Activation emails are sent automatically by the backend when a user is created
 * (POST /users) — there is no standalone send endpoint. This helper remains for
 * mock-mode flows only; calling it against the real backend throws.
 */
export async function sendActivationEmailApi(email: string): Promise<{ success: boolean; activationToken: string }> {
  const useMock = process.env.NEXT_PUBLIC_USE_MOCK === 'true';
  if (useMock) {
    return { success: true, activationToken: `act-${Date.now()}` };
  }
  throw new Error(
    'Standalone activation-email sending is not supported: the backend emails users automatically on account creation.'
  );
}

/**
 * Activate user account and set password via POST /auth/activation/confirm
 */
/**
 * Activate a user account using the token from the verification email.
 *
 * When a password is provided, the backend (POST /auth/verify-email) activates the
 * account AND replaces the emailed initial password with it in a single call.
 * Without a password it falls back to the plain GET link behavior.
 */
export async function activateAccountApi(token: string, password?: string): Promise<boolean> {
  const useMock = process.env.NEXT_PUBLIC_USE_MOCK === 'true';
  if (useMock) {
    // Mock mode: accept any non-empty token without touching the network.
    if (!token) throw new Error('Activation token is required');
    return true;
  }
  try {
    const response = await apiClient<{ data: { success: boolean; user?: unknown } }>(
      '/auth/verify-email',
      password
        ? { method: 'POST', body: { token, newPassword: password } }
        : { params: { token } }
    );
    return response?.data?.success ?? false;
  } catch (error) {
    console.error('[Auth API] Account activation failed:', error);
    throw error;
  }
}
