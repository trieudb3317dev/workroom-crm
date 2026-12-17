export type HealthStatus = 'ok' | 'error';

export interface ApiResponse<T> {
  data: T;
  meta?: Record<string, unknown>;
}

export interface HealthResponse {
  status: HealthStatus;
  service: string;
  timestamp: string;
  checks: {
    database: 'up' | 'down' | 'not_configured';
    redis: 'up' | 'down' | 'not_configured';
  };
}

export type UserRole = 'owner' | 'admin' | 'manager' | 'member' | 'guest';
