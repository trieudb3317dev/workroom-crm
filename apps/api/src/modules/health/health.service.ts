import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { RedisService } from '../../redis/redis.service';

@Injectable()
export class HealthService {
  constructor(private readonly dataSource: DataSource, private readonly redis: RedisService) {}

  async check() {
    let database: 'up' | 'down' = 'down';
    try {
      await this.dataSource.query('SELECT 1');
      database = 'up';
    } catch {}

    const redis: 'up' | 'down' = (await this.redis.ping()) ? 'up' : 'down';
    const status = database === 'up' && redis === 'up' ? 'ok' : 'error';

    return {
      status,
      service: 'workroom-api',
      timestamp: new Date().toISOString(),
      checks: { database, redis }
    };
  }
}
