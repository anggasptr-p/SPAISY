import type { Metadata } from 'next';
import { Leaf } from 'lucide-react';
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
    <main className="min-h-dvh bg-paper-100">
      <div className="lg:grid lg:min-h-dvh lg:grid-cols-[1.05fr_1fr]">
        {/* Field photo: on a phone it becomes a wide band that keeps the sun in frame. */}
        <aside className="relative isolate h-56 overflow-hidden sm:h-72 lg:h-auto lg:min-h-dvh">
          <img
            src="/sikap-bg.jpg"
            alt="Ladang saat matahari terbenam"
            width={1920}
            height={1080}
            fetchPriority="high"
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover object-[50%_64%] sm:object-[50%_60%] lg:object-[48%_54%]"
          />
          <div
            aria-hidden
            className="absolute inset-0 bg-gradient-to-t from-leaf-900 via-leaf-900/55 to-leaf-900/10"
          />

          <div className="absolute inset-x-0 bottom-0 px-5 pb-5 sm:px-6 sm:pb-6 lg:px-10 lg:pb-10">
            <div className="flex items-center gap-2.5">
              <span className="grid h-9 w-9 place-items-center rounded-lg border border-paper-50/25 bg-paper-50/10 text-paper-50">
                <Leaf aria-hidden className="h-[18px] w-[18px]" strokeWidth={1.75} />
              </span>
              <div>
                <p className="font-display text-lg leading-none text-paper-50">SPAISY</p>
                <p className="mt-1 text-[10px] uppercase tracking-[0.14em] text-paper-200/80">
                  Sprayer Automatic System
                </p>
              </div>
            </div>

            <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.16em] text-paper-200/80">
              Lahan SIKAP · SMAN 1 Kepanjen
            </p>
            <p className="mt-1 max-w-sm text-sm leading-relaxed text-paper-100/90">
              Purwarupa penyemprotan biopestisida berbasis ESP32 untuk program Sekolah Inovasi
              Ketahanan Pangan.
            </p>
            <p className="mt-3 text-[10px] text-paper-200/70">
              Tim Peneliti XI-4 · Karya Tulis Ilmiah 2026
            </p>
          </div>
        </aside>

        <section
          aria-label="Form masuk"
          className="flex items-center justify-center px-5 py-8 sm:py-10 lg:px-10 lg:py-12"
        >
          <LoginForm
            expired={reason === 'session_expired'}
            missing={reason === 'missing_session'}
            demoHint={demoHint}
          />
        </section>
      </div>
    </main>
  );
}
