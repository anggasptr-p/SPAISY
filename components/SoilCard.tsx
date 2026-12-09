'use client';

import { Sprout } from 'lucide-react';
import { SOIL_THRESHOLD } from '@/lib/constants';
import { useLanguage } from '@/lib/i18n';
import { cn, formatNumber } from '@/lib/utils';

interface SoilCardProps {
  value: number | null;
  threshold?: number;
  loading?: boolean;
  className?: string;
}

export default function SoilCard({
  value,
  threshold = SOIL_THRESHOLD,
  loading = false,
  className,
}: SoilCardProps) {
  const { t } = useLanguage();
  const below = value !== null && value < threshold;
  const pct = value === null ? 0 : Math.max(0, Math.min(100, value));

  return (
    <article
      aria-labelledby="soil-title"
      className={cn('card flex flex-col p-4 sm:p-5', className)}
    >
      <header className="flex items-start gap-2.5">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand/10 text-brand-ink">
          <Sprout aria-hidden className="h-[18px] w-[18px]" strokeWidth={1.9} />
        </span>
        <div className="min-w-0">
          <h2 id="soil-title" className="text-sm font-semibold leading-tight text-ink">
            {t('soil.title')}
          </h2>
          <p className="mt-0.5 text-[11px] text-ink-muted">{t('soil.sensor')}</p>
        </div>
        <span className="ml-auto shrink-0 rounded-full border border-line bg-raised px-2.5 py-1 font-mono text-[10px] font-medium tabular-nums text-ink-soft">
          {t('soil.thresholdShort', { value: threshold })}
        </span>
      </header>

      <div className="mt-4 flex items-baseline gap-1">
        {loading ? (
          <span aria-hidden className="skeleton block h-9 w-24" />
        ) : (
          <>
            <span className="text-4xl font-semibold leading-none tracking-tight tabular-nums text-ink sm:text-[2.75rem]">
              {formatNumber(value)}
            </span>
            <span className="text-sm font-medium text-ink-muted">%</span>
          </>
        )}
      </div>

      <div className="mt-5">
        <div className="relative h-6">
          <div className="absolute inset-x-0 top-1/2 h-2.5 -translate-y-1/2 overflow-hidden rounded-full bg-raised">
            <div
              className="h-full rounded-full transition-[width] duration-500"
              style={{
                width: `${pct}%`,
                background: below ? 'rgb(var(--warn))' : 'rgb(var(--brand))',
              }}
            />
          </div>
          {/* Threshold tick, the point where AUTO starts spraying. */}
          <div
            aria-hidden
            className="absolute inset-y-0 w-px bg-ink-soft/70"
            style={{ left: `${threshold}%` }}
          >
            <span className="absolute -top-1 left-1/2 h-2 w-2 -translate-x-1/2 rotate-45 bg-ink-soft/70" />
          </div>
        </div>
        <div className="mt-1 flex justify-between font-mono text-[10px] text-ink-muted">
          <span>0%</span>
          <span>{t('soil.threshold', { value: threshold })}</span>
          <span>100%</span>
        </div>
      </div>

      <p
        className={cn(
          'mt-auto pt-3 text-[11px] leading-relaxed',
          below ? 'text-warn-ink' : 'text-ink-muted',
        )}
      >
        {below ? t('soil.dry') : t('soil.ok')}
      </p>
    </article>
  );
}
