import { z } from 'zod';

const booleanFromString = z
  .string()
  .default('false')
  .transform((value) => value.toLowerCase() === 'true');

export const apiEnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  APP_NAME: z.string().default('Workroom'),
  API_PORT: z.coerce.number().int().positive().default(4000),
  DATABASE_URL: z.string().url().min(1),
  DATABASE_HOST: z.string().min(1)?.optional(),
  DATABASE_PORT: z.coerce.number().int().positive().default(5432).optional(),
  DATABASE_USER: z.string().min(1).optional(),
  DATABASE_PASSWORD: z.string().min(1).optional(),
  DATABASE_NAME: z.string().min(1).optional(),
  DATABASE_SSL: booleanFromString,
  REDIS_URL: z.union([z.string().url(), z.literal('')]).optional(),
  REDIS_HOST: z.string().min(1).default('localhost'),
  REDIS_PORT: z.coerce.number().int().positive().default(6379),
  REDIS_PASSWORD: z.string().optional().default(''),
  REDIS_USERNAME: z.string().optional().default(''),
  REDIS_TLS: booleanFromString,
  CORS_ORIGINS: z.string().default('http://localhost:3000'),
  LOG_LEVEL: z.enum(['error', 'warn', 'log', 'debug', 'verbose']).default('debug'),
  JWT_ACCESS_SECRET: z.string().min(32).default('local-development-access-secret-change-me-32'),
  JWT_ACCESS_TTL: z.string().default('15m'),
  REFRESH_TOKEN_TTL_DAYS: z.coerce.number().int().positive().default(30),
  OPENAI_API_KEY: z.string().optional().default(''),
  GROQ_API_KEY: z.string().optional().default(''),
  AI_API_KEY: z.string().optional().default(''),
  AI_MODEL: z.string().default('openai/gpt-oss-20b'),
  AI_BASE_URL: z.string().url().default('https://api.groq.com/openai/v1')
});

export type ApiEnv = z.infer<typeof apiEnvSchema>;

export function validateApiEnv(config: Record<string, unknown>): ApiEnv {
  return apiEnvSchema.parse(config);
}
