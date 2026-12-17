import { describe, expect, it } from 'vitest';
import type { ApiResponse, UserRole } from './index';

describe('shared contracts', () => {
  it('supports typed API response envelopes', () => {
    const response: ApiResponse<{ id: string }> = { data: { id: 'demo' } };
    expect(response.data.id).toBe('demo');
  });

  it('defines expected initial role vocabulary', () => {
    const role: UserRole = 'owner';
    expect(role).toBe('owner');
  });
});
