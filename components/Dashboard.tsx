'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AlertTriangle, Leaf, Radio, WifiOff, X } from 'lucide-react';
import ClimateCard from '@/components/ClimateCard';
import ControlPanel from '@/components/ControlPanel';
import { LanguageToggle, ThemeToggle } from '@/components/HeaderControls';
import SoilCard from '@/components/SoilCard';
import TankCard from '@/components/TankCard';
import TelemetryChart from '@/components/TelemetryChart';
import UserSessionBadge from '@/components/UserSessionBadge';
import { useLanguage } from '@/lib/i18n';
import { useTelemetry } from '@/lib/useTelemetry';
import { cn, formatRelative } from '@/lib/utils';

interface DashboardProps {
  sessionId: string;
  expiresAt: number;
}

export default function Dashboard({ sessionId, expiresAt }: DashboardProps) {
  const router = useRouter();
  const { t, lang } = useLanguage();
  const [now, setNow] = useState(0);

  const handleUnauthorized = useCallback(() => {
    router.replace('/login?reason=session_expired');
  }, [router]);

  const {
    latest,
    history,
    phase,
    source,
    transport,
    lastSync,
    sending,
    pending,
    notice,
    dismissNotice,
    sendCommand,
  } = useTelemetry({ sessionId, onUnauthorized: handleUnauthorized });

  useEffect(() => {
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), 1_000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(dismissNotice, 4_500);
    return () => clearTimeout(timer);
  }, [notice, dismissNotice]);

  const loading = latest === null && (phase === 'connecting' || phase === 'relay');
  const connected = phase === 'live' || phase === 'relay';
  const simulator = source === 'simulator' && transport === 'relay';

  const lastSprayAt = useMemo(() => {
    for (let index = history.length - 1; index >= 0; index -= 1) {
      if (history[index].pump_status === 'ON') return history[index].timestamp;
    }
    return null;
  }, [history]);

  const status = useMemo(() => {
    if (phase === 'live') {
      return {
        label: t('header.connectedWss'),
        short: t('header.liveShort'),
        className: 'border-brand/40 bg-brand/10 text-brand-ink',
        dot: 'bg-brand',
      };
    }
    if (phase === 'relay') {
      return {
        label: t('header.relay'),
        short: t('header.relayShort'),
        className: 'border-warn/40 bg-warn/10 text-warn-ink',
        dot: 'bg-warn',
      };
    }
    if (phase === 'connecting') {
      return {
        label: t('header.connecting'),
        short: t('header.connectingShort'),
        className: 'border-line bg-raised text-ink-soft',
        dot: 'bg-ink-muted',
      };
    }
    return {
      label: t('header.offline'),
      short: t('header.offlineShort'),
      className: 'border-danger/40 bg-danger/10 text-danger-ink',
      dot: 'bg-danger',
    };
  }, [phase, t]);

  return (
    <div className="min-h-[100dvh] overflow-x-hidden bg-canvas text-ink">
      <header className="sticky top-0 z-40 border-b border-line bg-canvas/90 backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-page items-center gap-2 px-3 pb-2.5 pt-[max(0.625rem,env(safe-area-inset-top))] sm:gap-3 sm:px-6">
          <div className="flex min-w-0 shrink-0 items-center gap-2">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand-solid text-white dark:text-[#052e16]">
              <Leaf aria-hidden className="h-[18px] w-[18px]" strokeWidth={1.9} />
            </span>
            <div className="min-w-0">
              <p className="text-base font-semibold leading-none tracking-tight text-ink">SPAISY</p>
              <p className="mt-1 hidden truncate text-[9px] uppercase tracking-[0.12em] text-ink-muted sm:block">
                {t('app.tagline')}
              </p>
            </div>
          </div>

          <span
            role="status"
            aria-live="polite"
            aria-label={status.label}
            className={cn(
              'ml-1 inline-flex min-h-8 min-w-0 shrink items-center gap-1.5 rounded-full border px-2.5 text-[10px] font-semibold uppercase tracking-[0.06em] sm:gap-2 sm:px-3',
              status.className,
            )}
          >
            <span aria-hidden className={cn('h-1.5 w-1.5 shrink-0 rounded-full', status.dot)} />
            <span className="truncate sm:hidden">{status.short}</span>
            <span className="hidden truncate sm:inline">{status.label}</span>
          </span>

          <div className="ml-auto flex shrink-0 items-center gap-1.5">
            <LanguageToggle />
            <ThemeToggle />
            <UserSessionBadge shortId={sessionId} expiresAt={expiresAt} />
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-page px-3 pb-56 pt-4 sm:px-6 sm:pb-60 lg:pb-10">
        <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-1">
          <div className="min-w-0">
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted">
              {t('app.venue')}
            </p>
            <h1 className="mt-1 text-[clamp(1.5rem,5vw,2rem)] font-semibold leading-tight tracking-tight text-ink">
              {t('dashboard.title')}
            </h1>
            <p className="mt-1 max-w-lg text-xs leading-relaxed text-ink-muted">
              {t('dashboard.subtitle')}
            </p>
          </div>
          <p className="shrink-0 text-[11px] tabular-nums text-ink-muted">
            {lastSync
              ? t('dashboard.updated', {
                  time: formatRelative(lastSync, now || lastSync, lang),
                })
              : t('dashboard.waiting')}
          </p>
        </div>

        <div className="mt-3 space-y-2">
          {phase === 'offline' && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-danger/40 bg-danger/10 px-3 py-2 text-[11px] leading-relaxed text-danger-ink"
            >
              <WifiOff aria-hidden className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <p>{t('dashboard.offlineBanner')}</p>
            </div>
          )}

          {simulator && (
            <div className="flex items-start gap-2 rounded-xl border border-warn/40 bg-warn/10 px-3 py-2 text-[11px] leading-relaxed text-warn-ink">
              <Radio aria-hidden className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <p>{t('dashboard.simulatorBanner')}</p>
            </div>
          )}
        </div>

        <div className="mt-3 grid grid-cols-1 gap-3 sm:mt-4 sm:gap-4 lg:grid-cols-12 lg:items-start">
          <TankCard
            level={latest?.tank_level ?? null}
            loading={loading}
            className="lg:col-span-6"
          />

          <ControlPanel
            className="lg:col-span-4 lg:col-start-9 lg:row-start-2"
            mode={latest?.mode ?? 'AUTO'}
            pump={latest?.pump_status ?? 'OFF'}
            tankLevel={latest?.tank_level ?? null}
            sending={sending}
            pending={pending}
            loading={loading}
            connected={connected}
            lastSprayAt={lastSprayAt}
            onMode={(mode) => void sendCommand({ mode })}
            onPump={() =>
              void sendCommand({ pump: latest?.pump_status === 'ON' ? 'OFF' : 'ON' })
            }
          />

          <SoilCard
            value={latest?.hum_soil ?? null}
            loading={loading}
            className="lg:col-span-3 lg:col-start-7 lg:row-start-1"
          />

          <ClimateCard
            temp={latest?.temp ?? null}
            humidity={latest?.hum_air ?? null}
            loading={loading}
            className="lg:col-span-3 lg:col-start-10 lg:row-start-1"
          />

          <TelemetryChart
            history={history}
            loading={loading}
            className="lg:col-span-8 lg:col-start-1 lg:row-start-2"
          />
        </div>

        <footer className="mt-4 hidden items-center justify-between gap-3 text-[10px] text-ink-muted lg:flex">
          <p>SPAISY · SMAN 1 Kepanjen · XI-4</p>
          <p>
            {t('dashboard.source.relay')}: {simulator ? t('dashboard.source.simulator') : transport === 'wss' ? t('dashboard.source.mqtt') : t('dashboard.source.relay')}
          </p>
        </footer>

        <p className="sr-only" role="status" aria-live="polite">
          {loading ? t('dashboard.loading') : ''}
        </p>
      </main>

      {notice && (
        <div
          role="alert"
          className="fixed bottom-[13.5rem] left-3 right-3 z-50 flex items-start gap-2 rounded-xl border border-danger/40 bg-surface px-3 py-2.5 text-[11px] leading-relaxed text-ink shadow-lg shadow-black/20 sm:left-auto sm:right-6 sm:bottom-6 sm:max-w-sm"
        >
          <AlertTriangle aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-danger" />
          <p className="flex-1">{t(notice.key)}</p>
          <button
            type="button"
            onClick={dismissNotice}
            aria-label={t('notice.close')}
            className="-my-1 -mr-1 grid h-8 w-8 shrink-0 place-items-center rounded-lg text-ink-muted transition-colors hover:bg-raised hover:text-ink"
          >
            <X aria-hidden className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
