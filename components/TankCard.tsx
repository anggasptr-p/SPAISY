'use client';

import { Droplet, FlaskConical, Lock } from 'lucide-react';
import { DRY_RUN_THRESHOLD } from '@/lib/constants';
import { useLanguage } from '@/lib/i18n';
import { cn, formatNumber } from '@/lib/utils';

interface TankCardProps {
  level: number | null;
  loading?: boolean;
  className?: string;
}

function levelTier(level: number): 'full' | 'good' | 'low' | 'critical' {
  if (level < DRY_RUN_THRESHOLD) return 'critical';
  if (level < 40) return 'low';
  if (level < 70) return 'good';
  return 'full';
}

const TIER_STYLE: Record<ReturnType<typeof levelTier>, string> = {
  full: 'border-brand/40 bg-brand/10 text-brand-ink',
  good: 'border-brand/40 bg-brand/10 text-brand-ink',
  low: 'border-warn/40 bg-warn/10 text-warn-ink',
  critical: 'border-danger/40 bg-danger/10 text-danger-ink',
};

export default function TankCard({ level, loading = false, className }: TankCardProps) {
  const { t } = useLanguage();
  const locked = level !== null && level < DRY_RUN_THRESHOLD;
  const tier = level === null ? null : levelTier(level);
  const fill = level === null ? 0 : Math.max(0, Math.min(100, level));

  return (
    <article
      aria-labelledby="tank-title"
      className={cn(
        'card relative flex flex-col overflow-hidden p-4 sm:p-5',
        locked && 'border-danger/50',
        className,
      )}
    >
      <header className="flex items-start gap-2.5">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand/10 text-brand-ink">
          <FlaskConical aria-hidden className="h-[18px] w-[18px]" strokeWidth={1.9} />
        </span>
        <div className="min-w-0">
          <h2 id="tank-title" className="text-sm font-semibold leading-tight text-ink">
            {t('tank.title')}
          </h2>
          <p className="mt-0.5 text-[11px] text-ink-muted">{t('tank.sensor')}</p>
        </div>
        {tier && (
          <span
            className={cn(
              'ml-auto shrink-0 rounded-full border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.08em]',
              TIER_STYLE[tier],
            )}
          >
            {t(`tank.level.${tier}`)}
          </span>
        )}
      </header>

      <div className="mt-4 flex flex-1 items-center gap-4 sm:gap-6">
        {/* Ultrasonic liquid gauge */}
        <div className="relative shrink-0">
          <div
            role="meter"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={level === null ? 0 : Math.round(fill)}
            aria-label={t('tank.aria', { level: level === null ? '--' : Math.round(fill) })}
            className={cn(
              'relative h-40 w-[104px] overflow-hidden rounded-2xl border bg-raised sm:h-44',
              locked ? 'border-danger/50' : 'border-line',
            )}
          >
            <div
              className="absolute inset-x-0 bottom-0 transition-[height] duration-700 ease-out"
              style={{ height: `${fill}%` }}
            >
              <div
                aria-hidden
                className="absolute inset-0"
                style={{
                  background: locked
                    ? 'linear-gradient(to top, rgb(var(--danger)), rgb(var(--danger-ink)))'
                    : 'linear-gradient(to top, rgb(var(--brand)), rgb(var(--brand-ink)))',
                  opacity: 0.75,
                }}
              />
              <svg
                aria-hidden
                viewBox="0 0 200 16"
                preserveAspectRatio="none"
                className="tank-wave absolute -top-2 left-0 h-4 w-[200%]"
                style={{ color: locked ? 'rgb(var(--danger))' : 'rgb(var(--brand))' }}
              >
                <path
                  d="M0 8 Q 25 0 50 8 T 100 8 T 150 8 T 200 8 V16 H0 Z"
                  fill="currentColor"
                  opacity="0.8"
                />
              </svg>
            </div>

            {/* Dry-run threshold marker at 15% */}
            <div
              aria-hidden
              className="absolute inset-x-0 border-t border-dashed border-ink-muted/50"
              style={{ bottom: `${DRY_RUN_THRESHOLD}%` }}
            />

            {/* Measurement ticks */}
            <div aria-hidden className="absolute inset-0 flex flex-col justify-between p-3">
              {[100, 75, 50, 25, 0].map((tick) => (
                <span key={tick} className="h-px w-3 bg-ink-muted/30" />
              ))}
            </div>

            <span className="absolute inset-x-0 top-2 text-center font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-ink-muted">
              JSN-SR04T
            </span>
          </div>
          <p className="mt-1.5 text-center font-mono text-[9px] uppercase tracking-[0.08em] text-ink-muted">
            {t('tank.threshold')}
          </p>
        </div>

        <div className="min-w-0 flex-1">
          {loading ? (
            <span aria-hidden className="skeleton block h-11 w-32" />
          ) : (
            <p className="flex items-baseline gap-1">
              <span className="text-[2.75rem] font-semibold leading-none tracking-tight tabular-nums text-ink sm:text-5xl">
                {formatNumber(level, level !== null && level < 10 ? 1 : 0)}
              </span>
              <span className="text-sm font-medium text-ink-muted">%</span>
            </p>
          )}

          <p className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-medium text-ink-soft">
            <Droplet aria-hidden className="h-3.5 w-3.5 shrink-0" />
            {t('tank.remaining')}
          </p>
          <p className="mt-1 text-xs leading-relaxed text-ink-muted">
            {tier ? t(`tank.status.${tier}`) : '--'}
          </p>

          {locked ? (
            <div className="mt-3 rounded-xl border border-danger/40 bg-danger/10 p-3">
              <p className="flex items-center gap-1.5 text-[11px] font-semibold text-danger-ink">
                <Lock aria-hidden className="h-3.5 w-3.5 shrink-0" />
                {t('tank.dryRun')}
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-danger-ink/90">
                {t('tank.dryRunBody')}
              </p>
            </div>
          ) : (
            <div className="mt-3 rounded-xl border border-line bg-raised px-3 py-2">
              <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-ink-muted">
                {t('tank.lockBadge')} · {DRY_RUN_THRESHOLD}%
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-ink-soft">
                {t('tank.lockArmed', { value: DRY_RUN_THRESHOLD })}
              </p>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
