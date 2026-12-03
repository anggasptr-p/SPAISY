import { existsSync } from 'node:fs';
import path from 'node:path';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import Dashboard from '@/components/Dashboard';
import { SESSION_COOKIE, verifySessionToken } from '@/lib/session';

export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  const session = await verifySessionToken(token);

  if (!session) redirect('/login?reason=missing_session');

  const hasModel = existsSync(path.join(process.cwd(), 'public', 'models', 'allio-shield.glb'));

  return (
    <Dashboard
      sessionId={session.sessionId.slice(0, 8)}
      expiresAt={session.expiresAt}
      hasModel={hasModel}
    />
  );
}
