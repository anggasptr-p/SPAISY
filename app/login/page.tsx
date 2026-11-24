import type { Metadata } from 'next';
import { Leaf, Sprout } from 'lucide-react';
import LoginForm from '@/components/LoginForm';

export const metadata: Metadata = { title: 'Masuk' };
export const dynamic = 'force-dynamic';

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ reason?: string }>;
}) {
  const params = await searchParams;
  const reason = typeof params.reason === 'string' ? params.reason : undefined;

  const demoMode = !process.env.DASHBOARD_PASSWORD_HASH;
  const demoHint = demoMode && !process.env.DASHBOARD_PASSWORD ? 'allio-demo' : null;

  return (
    <main className="relative isolate flex min-h-screen items-center justify-center overflow-hidden px-4 py-10">
      <div aria-hidden className="fixed inset-0 z-0">
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: "url('/sikap-bg.jpg')" }}
        />
        <div className="absolute inset-0 bg-gradient-to-br from-slate-950/85 via-emerald-950/80 to-slate-950/90" />
      </div>

      <div className="pointer-events-none absolute left-1/2 top-0 z-0 h-[420px] w-[420px] -translate-x-1/2 rounded-full bg-emerald-500/20 blur-[120px]" />
      <div className="pointer-events-none absolute bottom-0 right-0 z-0 h-[320px] w-[320px] rounded-full bg-emerald-400/10 blur-[110px]" />

      <Leaf
        aria-hidden
        strokeWidth={1}
        className="pointer-events-none absolute -right-8 -top-8 z-0 h-64 w-64 rotate-45 text-emerald-300/10 blur-[0.5px] sm:h-80 sm:w-80"
      />
      <Sprout
        aria-hidden
        strokeWidth={1}
        className="pointer-events-none absolute -bottom-10 -left-10 z-0 h-64 w-64 -rotate-12 text-emerald-300/10 blur-[0.5px] sm:h-80 sm:w-80"
      />

      <div className="relative z-10 w-full max-w-md">
        <LoginForm
          expired={reason === 'session_expired'}
          missing={reason === 'missing_session'}
          demoHint={demoHint}
        />
        <div className="mt-6 space-y-1 text-center">
          <p className="text-[10px] uppercase tracking-[0.22em] text-emerald-200/70">
            SPAISY · Sprayer Automatic System
          </p>
          <p className="text-[10px] tracking-wide text-slate-400">
            Sistem Otomatisasi Penyemprotan Pestisida Lahan SIKAP — SMAN 1 Kepanjen
          </p>
          <p className="text-[10px] tracking-wide text-slate-500">Tim Peneliti XI-4 SMAN 1 Kepanjen</p>
        </div>
      </div>
    </main>
  );
}
