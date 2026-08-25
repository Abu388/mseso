export class ApiError extends Error {
  status: number;
  body: unknown;

  constructor(message: string, status: number, body: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.body = body;
  }
}

interface RequestOptions extends Omit<RequestInit, 'method' | 'body'> {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  params?: Record<string, string | number | boolean | undefined>;
  timeout?: number;
}

function buildUrl(base: string | undefined, path: string, params?: Record<string, string | number | boolean | undefined>): string {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const defaultBase = 'https://mseso.arclabs.et';

  let url: URL;
  if (base && base.trim().length > 0) {
    url = new URL(normalizedPath, base);
  } else if (typeof window !== 'undefined' && window.location?.origin) {
    url = new URL(normalizedPath, window.location.origin);
  } else {
    url = new URL(normalizedPath, defaultBase);
  }

  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        url.searchParams.set(key, String(value));
      }
    });
  }
  return url.toString();
}

export async function apiClient<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, params, timeout = 15000, headers: customHeaders, ...rest } = options;

  const baseUrl = process.env.NEXT_PUBLIC_API_URL;
  const fullPath = path.startsWith('/api/v1') ? path : `/api/v1${path}`;
  const url = buildUrl(baseUrl, fullPath, params);

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);

  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;

  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData;
  const headers: Record<string, string> = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...((customHeaders as Record<string, string>) ?? {}),
  };

  try {
    const response = await fetch(url, {
      method,
      headers,
      body: body ? (isFormData ? body : JSON.stringify(body)) : undefined,
      signal: controller.signal,
      ...rest,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      let errorBody: any;
      try {
        errorBody = await response.json();
      } catch {
        errorBody = await response.text().catch(() => null);
      }

      const serverMessage =
        errorBody?.error?.message ||
        errorBody?.message ||
        `API request failed with status ${response.status}`;

      throw new ApiError(serverMessage, response.status, errorBody);
    }

    if (response.status === 204) {
      return undefined as T;
    }

    return response.json();
  } catch (error) {
    clearTimeout(timeoutId);
    if (error instanceof ApiError) throw error;
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw new ApiError('Request timed out. Please try again.', 408, null);
    }
    throw new ApiError(
      error instanceof Error ? error.message : 'Network error. Could not connect to authentication server.',
      0,
      null
    );
  }
}
