import { REDIS_TOKEN, REDIS_URL } from '@/lib/config';
import { SESSION_REDIS_KEY } from '@/lib/session-token';

/**
 * Edge-safe read of the active session token via the Upstash REST API.
 * Middleware cannot use the Node Redis entrypoint, so it talks REST directly.
 */
export async function getActiveSessionEdge(): Promise<string | null> {
  if (!REDIS_URL || !REDIS_TOKEN) return null;

  const endpoint = `${REDIS_URL.replace(/\/$/, '')}/get/${encodeURIComponent(SESSION_REDIS_KEY)}`;
  const response = await fetch(endpoint, {
    headers: { Authorization: `Bearer ${REDIS_TOKEN}` },
    cache: 'no-store',
  });

  if (!response.ok) throw new Error(`Upstash REST error (${response.status})`);

  const payload = (await response.json()) as { result?: unknown };
  const result = payload.result;
  if (typeof result !== 'string' || result.length === 0) return null;

  // The REST API may return either the raw value or a JSON-encoded string.
  try {
    const parsed = JSON.parse(result);
    return typeof parsed === 'string' ? parsed : result;
  } catch {
    return result;
  }
}
