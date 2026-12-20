import 'reflect-metadata';
import { resolve } from 'node:path';
import { config } from 'dotenv';
import { DataSource } from 'typeorm';
import { apiEnvSchema } from '@workroom/validation';
import { SystemMetadata1700000000000 } from './migrations/1700000000000-SystemMetadata';
import { WorkroomCore1766000000000 } from './migrations/1766000000000-WorkroomCore';
import { WorkroomExtendedResources1766100000000 } from './migrations/1766100000000-WorkroomExtendedResources';
import * as entities from './entities';

config({ path: resolve(__dirname, '../../../../.env') });
const env = apiEnvSchema.parse(process.env);

export default new DataSource({
  type: 'postgres',
  // host: env.DATABASE_HOST,
  // port: env.DATABASE_PORT,
  // username: env.DATABASE_USER,
  // password: env.DATABASE_PASSWORD,
  // database: env.DATABASE_NAME,
  url: env.DATABASE_URL,
  ssl: env.DATABASE_SSL ? { rejectUnauthorized: true } : false,
  entities: Object.values(entities),
  migrations: [SystemMetadata1700000000000, WorkroomCore1766000000000, WorkroomExtendedResources1766100000000],
  synchronize: false
});
