import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserEntity } from '../../database/entities';
import { RedisService } from '../../redis/redis.service';

@Injectable()
export class HealthService {
  constructor(
    @InjectRepository(UserEntity) private readonly users: Repository<UserEntity>,
    private readonly redis: RedisService
  ) {}

  async check() {
    let database: 'up' | 'down' = 'down';
    try {
      // A lightweight ORM query verifies both the connection and entity metadata.
      await this.users.find({ select: { id: true }, take: 1 });
      database = 'up';
    } catch {
      database = 'down';
    }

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
