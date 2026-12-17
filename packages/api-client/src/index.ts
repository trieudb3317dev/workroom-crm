export interface ApiClientOptions {
  baseUrl: string;
  getAccessToken?: () => string | null;
}

export function createApiClient(options: ApiClientOptions) {
  async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
    const token = options.getAccessToken?.();
    const response = await fetch(`${options.baseUrl.replace(/\/$/, '')}${path}`, {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...init.headers
      }
    });

    if (!response.ok) {
      throw new Error(`API request failed (${response.status})`);
    }

    return response.json() as Promise<T>;
  }

  return { request };
}
