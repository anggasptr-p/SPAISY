import { redis } from '@/lib/redis';
import { SESSION_REDIS_KEY, SESSION_TTL_SECONDS } from '@/lib/session-token';

export {
  SESSION_COOKIE,
  SESSION_REDIS_KEY,
  SESSION_TTL_SECONDS,
  createSessionToken,
  verifySessionToken,
} from '@/lib/session-token';
export type { VerifiedSession } from '@/lib/session-token';

export async function setActiveSession(token: string): Promise<void> {
  if (!redis) return;
  await redis.set(SESSION_REDIS_KEY, token, { ex: SESSION_TTL_SECONDS });
}

export async function getActiveSession(): Promise<string | null> {
  if (!redis) return null;
  return (await redis.get<string>(SESSION_REDIS_KEY)) ?? null;
}

export async function clearActiveSession(token: string): Promise<void> {
  if (!redis) return;
  const active = await getActiveSession();
  // Only the device that owns the active session may rotate/kill it.
  if (active && active === token) await redis.del(SESSION_REDIS_KEY);
}
