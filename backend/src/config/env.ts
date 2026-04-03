import { z } from 'zod';
import 'dotenv/config';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']),
  PORT: z.string().default('3001'),
  DATABASE_URL: z.string(),
  REDIS_URL: z.string().url(),
  JWT_ACCESS_SECRET: z.string().min(32),
  JWT_REFRESH_SECRET: z.string().min(32),
  JWT_ACCESS_EXPIRY: z.string().default('15m'),
  JWT_REFRESH_EXPIRY: z.string().default('7d'),
  JWT_RESET_SECRET: z.string().min(32).default('supersecret_reset_923847293847293847293847'),
  FRONTEND_URL: z.string().url(),
  STORAGE_MODE: z.enum(['local', 's3']).default('local'),
  UPLOADS_DIR: z.string().optional(),
});

export const env = envSchema.parse(process.env);
