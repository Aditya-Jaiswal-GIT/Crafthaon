const Redis = require('ioredis') as any;
import { env } from './env';

export const redis = new Redis(env.REDIS_URL, {
  maxRetriesPerRequest: 3,
  lazyConnect: true,
});

redis.on('error', (err: unknown) => console.error('Redis error:', err));
