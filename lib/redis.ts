import { Redis } from '@upstash/redis';
import { REDIS_TOKEN, REDIS_URL, isRedisConfigured } from '@/lib/config';

/**
 * Upstash Redis singleton for Node routes. `null` means the dashboard runs in
 * local demo mode: signed cookies guard sessions and telemetry is simulated.
 */
export const redis: Redis | null =
  REDIS_URL && REDIS_TOKEN ? new Redis({ url: REDIS_URL, token: REDIS_TOKEN }) : null;

export { isRedisConfigured };
