import { ServiceUnavailableException } from '@nestjs/common';
import { AiService } from './ai.service';

describe('AiService', () => {
  const user = { sub: 'user-1', email: 'owner@example.com', organizationId: 'org-1', role: 'owner' as const };

  it('fails closed when no AI provider key is configured', async () => {
    const db = { query: jest.fn() } as any;
    const config = { get: jest.fn((key: string) => key === 'OPENAI_API_KEY' ? '' : undefined) } as any;
    const service = new AiService(db, config);
    await expect(service.ask('Summarize tasks', user)).rejects.toBeInstanceOf(ServiceUnavailableException);
    expect(db.query).not.toHaveBeenCalled();
  });

  it('loads context only for the authenticated organization', async () => {
    const db = { query: jest.fn().mockResolvedValue([{ count: 0 }]) } as any;
    const config = { get: jest.fn((key: string, fallback?: string) => key === 'OPENAI_API_KEY' ? 'test-key' : fallback) } as any;
    const service = new AiService(db, config);
    const originalFetch = global.fetch;
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ choices: [{ message: { content: 'There are no records yet.' } }] })
    }) as any;
    try {
      const result = await service.ask('Summarize this workspace', user);
      expect(result.readOnly).toBe(true);
      expect(result.answer).toContain('no records');
      expect(db.query).toHaveBeenCalled();
      for (const call of db.query.mock.calls) expect(call[1]).toEqual(['org-1']);
    } finally {
      global.fetch = originalFetch;
    }
  });
});
