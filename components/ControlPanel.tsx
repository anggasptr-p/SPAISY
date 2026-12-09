'use client';

import { Clock, Cpu, Hand, Loader2, Lock, Power, TriangleAlert } from 'lucide-react';
import { DRY_RUN_THRESHOLD, PUMP_FLOW_LABEL } from '@/lib/constants';
import { useLanguage } from '@/lib/i18n';
import type { DeviceMode, PumpStatus } from '@/lib/types';
import { cn, formatClock } from '@/lib/utils';

interface ControlPanelProps {
  mode: DeviceMode;
  pump: PumpStatus;
  tankLevel: number | null;
  sending: boolean;
  pending: boolean;
  loading?: boolean;
  connected: boolean;
  lastSprayAt: number | null;
  onMode: (mode: DeviceMode) => void;
  onPump: () => void;
  className?: string;
}

export default function ControlPanel({
  mode,
  pump,
  tankLevel,
  sending,
  pending,
  loading = false,
  connected,
  lastSprayAt,
  onMode,
  onPump,
  className,
}: ControlPanelProps) {
  const { t, lang } = useLanguage();
  const isAuto = mode === 'AUTO';
  const pumpOn = pump === 'ON';
  const locked = tankLevel !== null && tankLevel < DRY_RUN_THRESHOLD;
  const controlsDisabled = loading || !connected || sending;
  // Turning an already-running pump off must stay possible even if the tank just ran low.
  const pumpDisabled = controlsDisabled || isAuto || (locked && !pumpOn);

  const pumpLabel = pumpOn ? t('control.stop') : t('control.activate');
  // The generic manual hint is redundant on a phone; safety and sync messages always stay.
  const showQuietHint = !locked && !pending && connected && !isAuto;
  const pumpTone = pumpDisabled
    ? 'border border-line bg-raised text-ink-soft'
    : pumpOn
      ? 'bg-danger text-white dark:text-[#200404]'
      : 'bg-brand-solid text-white dark:text-[#052e16]';

  return (
    <section
      aria-label={t('control.title')}
      className={cn(
        'fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2.5 shadow-[0_-12px_32px_rgba(0,0,0,0.14)] sm:px-4',
        'lg:static lg:z-auto lg:rounded-2xl lg:border lg:bg-surface lg:p-5 lg:shadow-none',
        className,
      )}
    >
      <div className="mx-auto w-full max-w-page lg:max-w-none">
        <header className="hidden items-center justify-between gap-3 lg:flex">
          <div>
            <h2 className="text-sm font-semibold text-ink">
              {t('control.title')}
            </h2>
            <p className="mt-0.5 text-[11px] text-ink-muted">
              {t('control.pump')} · {PUMP_FLOW_LABEL}
            </p>
          </div>
          <span
            className={cn(
              'inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.08em]',
              pumpOn
                ? 'border-brand/40 bg-brand/10 text-brand-ink'
                : 'border-line bg-raised text-ink-muted',
            )}
          >
            <span
              aria-hidden
              className={cn('h-1.5 w-1.5 rounded-full', pumpOn ? 'bg-brand' : 'bg-ink-muted')}
            />
            {pumpOn ? t('control.pumpOn') : t('control.pumpOff')}
          </span>
        </header>

        <div className="mt-1 lg:mt-4">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-ink-muted lg:hidden">
              {t('control.mode')}
            </p>
            <span className="hidden text-[11px] text-ink-muted lg:block">
              {t('control.pump')}
            </span>
            {(pending || sending) && (
              <span
                role="status"
                className="inline-flex items-center gap-1 text-[10px] font-medium text-warn-ink"
              >
                <Loader2 aria-hidden className="h-3 w-3 animate-spin" />
                {t('control.syncing')}
              </span>
            )}
          </div>

          <div
            role="group"
            aria-label={t('control.mode')}
            className="mt-1.5 grid grid-cols-2 gap-1 rounded-xl border border-line bg-raised p-1"
          >
            {(['AUTO', 'MANUAL'] as DeviceMode[]).map((option) => {
              const active = mode === option;
              const Icon = option === 'AUTO' ? Cpu : Hand;
              return (
                <button
                  key={option}
                  type="button"
                  onClick={() => onMode(option)}
                  aria-pressed={active}
                  disabled={controlsDisabled}
                  className={cn(
                    'flex min-h-12 items-center justify-center gap-1.5 rounded-lg px-2 text-xs font-semibold tracking-wide transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand disabled:opacity-50',
                    active
                      ? 'bg-brand-solid text-white shadow-sm dark:text-[#052e16]'
                      : 'text-ink-soft hover:bg-surface hover:text-ink',
                  )}
                >
                  <Icon aria-hidden className="h-4 w-4" strokeWidth={1.9} />
                  {t(`control.${option.toLowerCase()}`)}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-2.5 lg:mt-3">
          <button
            type="button"
            onClick={onPump}
            disabled={pumpDisabled}
            aria-describedby="pump-note"
            className={cn(
              'flex min-h-14 w-full items-center justify-center gap-3 rounded-xl px-3 py-2.5 text-left transition-[background-color,transform] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-surface active:translate-y-px disabled:pointer-events-none lg:min-h-16',
              pumpTone,
            )}
          >
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-black/10 dark:bg-black/15">
              <Power aria-hidden className="h-5 w-5" strokeWidth={2.1} />
            </span>
            <span className="min-w-0">
              <span className="block truncate text-sm font-semibold leading-tight">{pumpLabel}</span>
              <span className="mt-0.5 block font-mono text-[9px] font-medium uppercase tracking-[0.1em] opacity-80">
                {PUMP_FLOW_LABEL} · RELAY 5V
              </span>
            </span>
          </button>

          <p
            id="pump-note"
            className={cn(
              'mt-1.5 text-[10px] leading-relaxed text-ink-muted lg:mt-2 lg:text-[11px]',
              showQuietHint && 'hidden lg:block',
            )}
          >
            {locked ? (
              <span className="inline-flex items-start gap-1 font-medium text-danger-ink">
                <Lock aria-hidden className="mt-0.5 h-3 w-3 shrink-0" />
                {t('control.locked')}
              </span>
            ) : isAuto ? (
              t('control.autoLocked')
            ) : !connected ? (
              t('control.noConnection')
            ) : pending ? (
              <span className="inline-flex items-start gap-1 text-warn-ink">
                <TriangleAlert aria-hidden className="mt-0.5 h-3 w-3 shrink-0" />
                {t('control.pendingHint')}
              </span>
            ) : (
              t('control.manualHint')
            )}
          </p>
        </div>

        <footer className="mt-2 flex items-center justify-between gap-3 border-t border-line pt-2 lg:mt-4 lg:pt-3">
          <p className="inline-flex min-w-0 items-center gap-1.5 text-[10px] text-ink-muted">
            <Clock aria-hidden className="h-3 w-3 shrink-0" />
            <span className="truncate">
              {t('control.lastSpray')}:{' '}
              <span className="font-medium tabular-nums text-ink-soft">
                {lastSprayAt ? formatClock(lastSprayAt, lang) : t('control.never')}
              </span>
            </span>
          </p>
          <p className="shrink-0 font-mono text-[9px] uppercase tracking-[0.08em] text-ink-muted">
            {t('control.transport')}
          </p>
        </footer>
      </div>
    </section>
  );
}
