import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import {
  SESSION_COOKIE,
  SESSION_TTL_SECONDS,
  createSessionToken,
  setActiveSession,
} from '@/lib/session';
import { isRedisConfigured } from '@/lib/redis';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

interface LoginBody {
  password?: unknown;
}

export async function POST(request: Request) {
  let body: LoginBody;
  try {
    body = (await request.json()) as LoginBody;
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const password = typeof body.password === 'string' ? body.password : '';
  if (!password) {
    return NextResponse.json({ error: 'Password is required' }, { status: 400 });
  }

  const passwordHash = process.env.DASHBOARD_PASSWORD_HASH;
  const demoPassword = process.env.DASHBOARD_PASSWORD ?? 'allio-demo';
  const demoMode = !passwordHash;

  let valid = false;
  if (passwordHash) {
    try {
      valid = await bcrypt.compare(password, passwordHash);
    } catch {
      return NextResponse.json(
        { error: 'DASHBOARD_PASSWORD_HASH is not a valid bcrypt hash' },
        { status: 500 },
      );
    }
  } else {
    // Local demo fallback so the dashboard can be explored before secrets exist.
    valid = password === demoPassword;
  }

  if (!valid) {
    return NextResponse.json({ error: 'Invalid password' }, { status: 401 });
  }

  // A successful login rotates the Redis token, force-kicking any older device.
  const { token } = await createSessionToken();
  await setActiveSession(token);

  const response = NextResponse.json({
    ok: true,
    demo: demoMode,
    strictSingleSession: isRedisConfigured,
  });
  response.cookies.set({
    name: SESSION_COOKIE,
    value: token,
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_TTL_SECONDS,
  });
  return response;
}
