'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, Loader2, LockKeyhole, ShieldCheck, TriangleAlert } from 'lucide-react';
import { useLanguage } from '@/lib/i18n';

interface LoginFormProps {
  expired: boolean;
  missing: boolean;
  demoHint: string | null;
}

export default function LoginForm({ expired, missing, demoHint }: LoginFormProps) {
  const router = useRouter();
  const { t } = useLanguage();
  const [password, setPassword] = useState('');
  const [reveal, setReveal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading) return;
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const payload = (await response.json()) as { error?: string };

      if (!response.ok) {
        setError(payload.error === 'Invalid password' ? t('login.invalid') : t('login.failed'));
        setLoading(false);
        return;
      }

      router.replace('/');
      router.refresh();
    } catch {
      setError(t('login.network'));
      setLoading(false);
    }
  }

  return (
    <div className="w-full max-w-sm">
      <p className="eyebrow">{t('login.eyebrow')}</p>
      <h1 className="mt-2 text-[clamp(1.5rem,5vw,1.9rem)] font-semibold leading-tight tracking-tight text-ink">
        {t('login.title')}
      </h1>
      <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">{t('login.subtitle')}</p>

      {(expired || missing) && (
        <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-warn/40 bg-warn/10 px-3.5 py-3 text-[11px] leading-relaxed text-warn-ink">
          <TriangleAlert aria-hidden className="mt-0.5 h-4 w-4 shrink-0" />
          <p>{expired ? t('login.sessionExpired') : t('login.missingSession')}</p>
        </div>
      )}

      <form onSubmit={submit} className="mt-5 space-y-4">
        <div>
          <label htmlFor="password" className="field-label">
            {t('login.passwordLabel')}
          </label>
          <div className="relative mt-1.5">
            <LockKeyhole
              aria-hidden
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
            />
            <input
              id="password"
              name="password"
              type={reveal ? 'text' : 'password'}
              autoComplete="current-password"
              required
              autoFocus
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder={t('login.passwordPlaceholder')}
              className="input-field pl-10 pr-14"
              aria-invalid={Boolean(error)}
              aria-describedby={error ? 'login-error' : undefined}
            />
            <button
              type="button"
              onClick={() => setReveal((value) => !value)}
              className="absolute right-1 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-lg text-ink-muted transition-colors hover:bg-raised hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
              aria-label={reveal ? t('login.hidePassword') : t('login.showPassword')}
            >
              {reveal ? (
                <EyeOff aria-hidden className="h-4 w-4" />
              ) : (
                <Eye aria-hidden className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        {error && (
          <div
            id="login-error"
            role="alert"
            className="flex items-start gap-2 rounded-lg border border-danger/40 bg-danger/10 px-3 py-2.5 text-[11px] leading-relaxed text-danger-ink"
          >
            <TriangleAlert aria-hidden className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <p>{error}</p>
          </div>
        )}

        <button type="submit" disabled={loading || !password} className="btn-primary w-full">
          {loading ? (
            <Loader2 aria-hidden className="h-4 w-4 animate-spin" />
          ) : (
            <ShieldCheck aria-hidden className="h-4 w-4" />
          )}
          {loading ? t('login.verifying') : t('login.submit')}
        </button>
      </form>

      {demoHint && (
        <p className="mt-4 rounded-lg border border-line bg-raised px-3 py-2.5 text-[11px] leading-relaxed text-ink-muted">
          {t('login.demoLead')}
          <code className="font-mono text-brand-ink">{demoHint}</code>
          {t('login.demoMiddle')}
          <code className="font-mono text-ink-soft">DASHBOARD_PASSWORD_HASH</code>
          {t('login.demoTail')}
        </p>
      )}

      <div className="mt-6 flex items-center gap-1.5 text-[10px] text-ink-muted">
        <ShieldCheck aria-hidden className="h-3 w-3 shrink-0" />
        {t('login.footer')}
      </div>
    </div>
  );
}
