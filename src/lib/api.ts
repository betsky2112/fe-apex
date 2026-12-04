export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || '';

export interface ApiRequestOptions extends RequestInit {
  params?: Record<string, string | number | boolean | undefined>;
}

export class ApiError extends Error {
  public readonly status: number;
  public readonly data: unknown;

  constructor(message: string, status: number, data?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

export async function apiClient<T>(
  endpoint: string,
  options: ApiRequestOptions = {}
): Promise<T> {
  const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  let url = `${API_BASE_URL}${cleanEndpoint}`;

  if (options.params) {
    const searchParams = new URLSearchParams();
    Object.entries(options.params).forEach(([key, value]) => {
      if (value !== undefined) {
        searchParams.append(key, String(value));
      }
    });
    const queryString = searchParams.toString();
    if (queryString) {
      url += `?${queryString}`;
    }
  }

  const headers = new Headers(options.headers || {});
  if (!headers.has('Content-Type') && !(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await fetch(url, {
    ...options,
    headers,
    credentials: 'include',
  });

  const responseData = (await response.json().catch(() => null)) as
    | { message?: string; [key: string]: unknown }
    | null;

  if (!response.ok) {
    if (
      response.status === 401 &&
      typeof window !== 'undefined' &&
      !cleanEndpoint.startsWith('/api/auth/login') &&
      !cleanEndpoint.startsWith('/api/auth/me')
    ) {
      window.dispatchEvent(new CustomEvent('apex_auth_expired'));
    }

    const errorMessage =
      responseData?.message ||
      `Permintaan gagal dengan status ${response.status}: ${response.statusText}`;
    throw new ApiError(errorMessage, response.status, responseData);
  }

  return responseData as T;
}
