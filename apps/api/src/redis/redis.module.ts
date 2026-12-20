import { Global, Logger, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';
import { RedisService } from './redis.service';
import { REDIS_CLIENT } from './redis.constant';

@Global()
@Module({
  providers: [
    {
      provide: REDIS_CLIENT,
      inject: [ConfigService],
      useFactory: async (config: ConfigService) => {
        const logger = new Logger('Redis');
        const url = config.get<string>('REDIS_URL');
        const password = config.get<string>('REDIS_PASSWORD') || undefined;
        const client = url
          ? new Redis(url, {
              password,
              maxRetriesPerRequest: 2,
              enableReadyCheck: true,
              retryStrategy: (attempt) => Math.min(attempt * 500, 5000),
              reconnectOnError: (error) => error.message.includes('READONLY')
            })
          : new Redis({
              host: config.get<string>('REDIS_HOST', 'localhost'),
              port: config.get<number>('REDIS_PORT', 6379),
              username: config.get<string>('REDIS_USERNAME') || undefined,
              password,
              tls: config.get<boolean>('REDIS_TLS', false) ? {} : undefined,
              lazyConnect: true,
              maxRetriesPerRequest: 2,
              enableReadyCheck: true,
              retryStrategy: (attempt) => Math.min(attempt * 500, 5000)
            });
        client.on('error', (error) => logger.error(`Redis connection error: ${error.message}`));
        client.on('ready', () => logger.log('Redis connection ready'));
        try {
          if (client.status === 'wait') await client.connect();
          await client.ping();
        } catch (error) {
          logger.error('Initial Redis connection failed; the client will keep retrying.');
          // Do not silently report a healthy API when Redis is required for this deployment.
          throw error;
        }
        return client;
      }
    },
    RedisService
  ],
  exports: [REDIS_CLIENT, RedisService]
})
export class RedisModule {}
