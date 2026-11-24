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
    <div className="relative isolate min-h-screen">
      <div aria-hidden className="fixed inset-0 z-0">
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: "url('/sikap-bg.jpg')" }}
        />
        <div className="absolute inset-0 bg-gradient-to-br from-slate-950/85 via-emerald-950/80 to-slate-950/90" />
      </div>

      <div className="relative z-10">
        <Dashboard
          sessionId={session.sessionId.slice(0, 8)}
          expiresAt={session.expiresAt}
          hasModel={hasModel}
        />
      </div>
    </div>
  );
}
