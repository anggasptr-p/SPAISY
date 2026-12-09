import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { SESSION_COOKIE, verifySessionToken } from '@/lib/session-token';
import { getActiveSessionEdge } from '@/lib/redis-edge';
import { isRedisConfigured } from '@/lib/config';

const PUBLIC_PREFIXES = ['/login', '/api/auth/login', '/api/auth/logout'];

function isPublicPath(pathname: string): boolean {
  if (PUBLIC_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`))) {
    return true;
  }
  return (
    pathname === '/manifest.json' ||
    pathname === '/sw.js' ||
    pathname === '/icon.svg' ||
    pathname.startsWith('/images/') ||
    pathname.startsWith('/icon-') ||
    pathname.startsWith('/icons/') ||
    pathname.startsWith('/models/')
  );
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (isPublicPath(pathname)) return NextResponse.next();

  const wantsJson =
    pathname.startsWith('/api/') || request.headers.get('accept')?.includes('application/json');

  const unauthorized = (reason: 'missing_session' | 'session_expired') => {
    if (wantsJson) {
      const response = NextResponse.json({ error: 'Unauthorized', reason }, { status: 401 });
      response.cookies.delete(SESSION_COOKIE);
      return response;
    }
    const response = NextResponse.redirect(new URL(`/login?reason=${reason}`, request.url));
    response.cookies.delete(SESSION_COOKIE);
    return response;
  };

  const clientToken = request.cookies.get(SESSION_COOKIE)?.value;
  if (!clientToken) return unauthorized('missing_session');

  const session = await verifySessionToken(clientToken);
  if (!session) return unauthorized('session_expired');

  // Strict Single Active Session: the cookie must match the Redis token.
  // Without Redis the signed cookie is the only guard (local demo mode).
  if (isRedisConfigured) {
    try {
      const activeToken = await getActiveSessionEdge();
      if (!activeToken || activeToken !== clientToken) return unauthorized('session_expired');
    } catch {
      return NextResponse.json({ error: 'Session store unavailable' }, { status: 503 });
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
