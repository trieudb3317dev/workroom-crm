import { describe, expect, it } from 'vitest';
import { validateApiEnv } from './index';

describe('validateApiEnv', () => {
  it('parses numeric ports and local development settings', () => {
    const result = validateApiEnv({
      DATABASE_HOST: 'localhost',
      DATABASE_USER: 'workroom',
      DATABASE_PASSWORD: 'secret',
      DATABASE_NAME: 'workroom'
    });
    expect(result.API_PORT).toBe(4000);
    expect(result.DATABASE_SSL).toBe(false);
  });

  it('rejects missing database credentials', () => {
    expect(() => validateApiEnv({})).toThrow();
  });
});
