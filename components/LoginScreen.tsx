'use client';

import { Leaf } from 'lucide-react';
import LoginForm from '@/components/LoginForm';
import { LanguageToggle, ThemeToggle } from '@/components/HeaderControls';
import { useLanguage } from '@/lib/i18n';

interface LoginScreenProps {
  expired: boolean;
  missing: boolean;
  demoHint: string | null;
}

export default function LoginScreen({ expired, missing, demoHint }: LoginScreenProps) {
  const { t } = useLanguage();

  return (
    <main className="min-h-[100dvh] overflow-x-hidden bg-canvas">
      <div className="lg:grid lg:min-h-[100dvh] lg:grid-cols-[1.05fr_1fr]">
        <aside className="relative isolate h-52 overflow-hidden sm:h-64 lg:h-auto lg:min-h-[100dvh]">
          <img
            src="/images/hero-lahan.jpg"
            alt={t('login.photoAlt')}
            width={1920}
            height={1080}
            fetchPriority="high"
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover object-[50%_64%] sm:object-[50%_60%] lg:object-[48%_54%]"
          />
          <div
            aria-hidden
            className="absolute inset-0 bg-gradient-to-t from-[#04120b] via-[#04120b]/60 to-[#04120b]/5"
          />

          <div className="absolute inset-x-0 bottom-0 px-5 pb-5 sm:px-6 lg:px-10 lg:pb-10">
            <div className="flex items-center gap-2.5">
              <span className="grid h-9 w-9 place-items-center rounded-xl border border-white/25 bg-white/10 text-white">
                <Leaf aria-hidden className="h-[18px] w-[18px]" strokeWidth={1.9} />
              </span>
              <div>
                <p className="text-lg font-semibold leading-none tracking-tight text-white">SPAISY</p>
                <p className="mt-1 text-[10px] uppercase tracking-[0.14em] text-white/75">
                  {t('app.tagline')}
                </p>
              </div>
            </div>

            <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.14em] text-white/75">
              {t('app.venue')}
            </p>
            <p className="mt-1 max-w-sm text-sm leading-relaxed text-white/85">{t('login.heroCopy')}</p>
            <p className="mt-3 text-[10px] text-white/60">{t('login.team')}</p>
          </div>
        </aside>

        <section
          aria-label={t('login.formAria')}
          className="flex items-center justify-center px-5 py-8 sm:py-10 lg:px-10 lg:py-12"
        >
          <div className="w-full max-w-sm">
            <div className="mb-6 flex items-center justify-end gap-1.5">
              <LanguageToggle />
              <ThemeToggle />
            </div>
            <LoginForm expired={expired} missing={missing} demoHint={demoHint} />
          </div>
        </section>
      </div>
    </main>
  );
}
