export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

export interface ApiRequestOptions extends RequestInit {
  params?: Record<string, string | number | boolean | undefined>;
}

export async function apiClient<T>(endpoint: string, options: ApiRequestOptions = {}): Promise<T> {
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

  // Otomatis inject Bearer token dari sesi LocalStorage
  if (typeof window !== 'undefined') {
    try {
      const rawUser = localStorage.getItem('apex_user');
      if (rawUser) {
        const parsed = JSON.parse(rawUser);
        if (parsed.token) {
          headers.set('Authorization', `Bearer ${parsed.token}`);
        }
      }
    } catch {
      // Ignore parse error
    }
  }

  const response = await fetch(url, {
    ...options,
    headers,
  });

  const responseData = await response.json().catch(() => null);

  if (!response.ok) {
    const errorMessage =
      responseData?.message ||
      `Permintaan gagal dengan status ${response.status}: ${response.statusText}`;
    throw new Error(errorMessage);
  }

  return responseData as T;
}
