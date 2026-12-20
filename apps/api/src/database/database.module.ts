import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigService } from '@nestjs/config';
import * as entities from './entities';
import { apiEnvSchema } from '@workroom/validation';

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres' as const,
        url: process.env.DATABASE_URL || config.get<string>('DATABASE_URL'),
        ssl: config.get<boolean>('DATABASE_SSL', false) ? { rejectUnauthorized: true } : false,
        entities: Object.values(entities),
        autoLoadEntities: true,
        synchronize: false,
        migrationsRun: false,
        retryAttempts: 5,
        retryDelay: 3000
      })
    })
  ]
})
export class DatabaseModule {}
