const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1';

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly payload?: unknown
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

function getErrorMessage(payload: unknown, fallback: string): string {
  if (!payload || typeof payload !== 'object') return fallback;

  const data = payload as Record<string, unknown>;
  const candidate = data.message ?? data.error ?? data.detail;

  if (typeof candidate === 'string' && candidate.trim()) return candidate;
  if (Array.isArray(candidate)) {
    const messages = candidate.map((item) => {
      if (typeof item === 'string') return item;
      if (item && typeof item === 'object' && 'message' in item) {
        return String((item as { message: unknown }).message);
      }
      return JSON.stringify(item);
    });
    if (messages.length) return messages.join('; ');
  }
  if (candidate && typeof candidate === 'object') {
    const nested = candidate as Record<string, unknown>;
    if (typeof nested.message === 'string') return nested.message;
    if (typeof nested.error === 'string') return nested.error;
    return JSON.stringify(candidate);
  }
  return typeof data.statusCode === 'number'
    ? `${fallback} (HTTP ${data.statusCode})`
    : fallback;
}

export async function apiRequest<T>(
  path: string,
  init: RequestInit = {},
  authenticated = true
): Promise<T> {
  const token = typeof window !== 'undefined'
    ? sessionStorage.getItem('workroom_access')
    : null;

  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...init,
      credentials: 'include',
      headers: {
        ...(init.body ? { 'Content-Type': 'application/json' } : {}),
        ...(authenticated && token ? { Authorization: `Bearer ${token}` } : {}),
        ...init.headers
      }
    });
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    throw new ApiError(`Unable to reach Workroom API: ${detail}`, 0);
  }

  const contentType = response.headers.get('content-type') ?? '';
  const payload: unknown = contentType.includes('application/json')
    ? await response.json().catch(() => null)
    : await response.text().catch(() => '');

  if (!response.ok) {
    throw new ApiError(
      getErrorMessage(payload, `Request failed (${response.status})`),
      response.status,
      payload
    );
  }

  return payload as T;
}

export function setAccessToken(token: string) {
  sessionStorage.setItem('workroom_access', token);
}

export function clearAccessToken() {
  sessionStorage.removeItem('workroom_access');
}
