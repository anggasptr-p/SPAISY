export const SESSION_COOKIE = 'session_token';
export const SESSION_REDIS_KEY = 'allio_active_session';
export const SESSION_TTL_SECONDS = 86_400; // 24 hours

const FALLBACK_SECRET = 'allio-shield-32-local-demo-secret';

export interface VerifiedSession {
  token: string;
  sessionId: string;
  expiresAt: number;
}

function sessionSecret(): string {
  return (
    process.env.SESSION_SECRET ||
    process.env.DASHBOARD_PASSWORD_HASH ||
    (process.env.DASHBOARD_PASSWORD ? `pwd:${process.env.DASHBOARD_PASSWORD}` : FALLBACK_SECRET)
  );
}

function base64UrlEncode(bytes: Uint8Array): string {
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlDecode(value: string): Uint8Array {
  const normalized = value.replace(/-/g, '+').replace(/_/g, '/');
  const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, '=');
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

async function hmacKey(): Promise<CryptoKey> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(sessionSecret()));
  return crypto.subtle.importKey('raw', digest, { name: 'HMAC', hash: 'SHA-256' }, false, [
    'sign',
    'verify',
  ]);
}

async function sign(payload: string): Promise<string> {
  const key = await hmacKey();
  const signature = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(payload));
  return base64UrlEncode(new Uint8Array(signature));
}

/**
 * Token format: `v1.<uuid>.<expiryEpochSeconds>.<hmacSignature>`.
 * The signature authenticates the cookie without a database round trip;
 * Redis adds the strict single-active-session guarantee on top.
 */
export async function createSessionToken(now = Date.now()): Promise<{ token: string; expiresAt: number }> {
  const sessionId = crypto.randomUUID();
  const expiresAt = Math.floor(now / 1000) + SESSION_TTL_SECONDS;
  const payload = `${sessionId}.${expiresAt}`;
  const token = `v1.${payload}.${await sign(payload)}`;
  return { token, expiresAt };
}

export async function verifySessionToken(
  token: string | undefined | null,
  now = Date.now(),
): Promise<VerifiedSession | null> {
  if (!token) return null;
  const parts = token.split('.');
  if (parts.length !== 4 || parts[0] !== 'v1') return null;

  const [, sessionId, expiryRaw, signature] = parts;
  const expiresAt = Number(expiryRaw);
  if (!sessionId || !Number.isFinite(expiresAt) || expiresAt * 1000 <= now) return null;

  try {
    const key = await hmacKey();
    const valid = await crypto.subtle.verify(
      'HMAC',
      key,
      base64UrlDecode(signature) as unknown as BufferSource,
      new TextEncoder().encode(`${sessionId}.${expiresAt}`),
    );
    if (!valid) return null;
  } catch {
    return null;
  }

  return { token, sessionId, expiresAt };
}
