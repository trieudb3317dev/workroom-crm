import { Test } from '@nestjs/testing';
import { DataSource } from 'typeorm';
import { HealthService } from '../src/modules/health/health.service';
import { RedisService } from '../src/redis/redis.service';

describe('HealthService', () => {
  it('returns healthy when database and redis are available', async () => {
    const module = await Test.createTestingModule({
      providers: [
        HealthService,
        { provide: DataSource, useValue: { query: jest.fn().mockResolvedValue([{ '?column?': 1 }]) } },
        { provide: RedisService, useValue: { ping: jest.fn().mockResolvedValue(true) } }
      ]
    }).compile();

    const service = module.get(HealthService);
    const result = await service.check();

    expect(result.status).toBe('ok');
    expect(result.checks).toEqual({ database: 'up', redis: 'up' });
    await module.close();
  });
});
