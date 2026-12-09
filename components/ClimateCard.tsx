'use client';

import { Thermometer, Waves } from 'lucide-react';
import { useLanguage } from '@/lib/i18n';
import { cn, formatNumber } from '@/lib/utils';

interface ClimateCardProps {
  temp: number | null;
  humidity: number | null;
  loading?: boolean;
  className?: string;
}

export default function ClimateCard({
  temp,
  humidity,
  loading = false,
  className,
}: ClimateCardProps) {
  const { t } = useLanguage();

  return (
    <article
      aria-labelledby="climate-title"
      className={cn('card flex flex-col p-4 sm:p-5', className)}
    >
      <header className="flex items-start gap-2.5">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand/10 text-brand-ink">
          <Thermometer aria-hidden className="h-[18px] w-[18px]" strokeWidth={1.9} />
        </span>
        <div className="min-w-0">
          <h2 id="climate-title" className="text-sm font-semibold leading-tight text-ink">
            {t('climate.title')}
          </h2>
          <p className="mt-0.5 text-[11px] text-ink-muted">{t('climate.sensor')}</p>
        </div>
      </header>

      <div className="mt-4 grid flex-1 grid-cols-2 gap-2">
        <div className="rounded-xl border border-line bg-raised p-3">
          <p className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-ink-muted">
            <Thermometer aria-hidden className="h-3 w-3 shrink-0" />
            {t('climate.temp')}
          </p>
          <p className="mt-2 flex items-baseline gap-0.5">
            {loading ? (
              <span aria-hidden className="skeleton block h-6 w-14" />
            ) : (
              <>
                <span className="text-2xl font-semibold leading-none tabular-nums text-ink">
                  {formatNumber(temp)}
                </span>
                <span className="text-[11px] font-medium text-ink-muted">°C</span>
              </>
            )}
          </p>
          <p className="mt-1.5 text-[10px] leading-snug text-ink-muted">{t('climate.tempNote')}</p>
        </div>

        <div className="rounded-xl border border-line bg-raised p-3">
          <p className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-ink-muted">
            <Waves aria-hidden className="h-3 w-3 shrink-0" />
            {t('climate.humidity')}
          </p>
          <p className="mt-2 flex items-baseline gap-0.5">
            {loading ? (
              <span aria-hidden className="skeleton block h-6 w-14" />
            ) : (
              <>
                <span className="text-2xl font-semibold leading-none tabular-nums text-ink">
                  {formatNumber(humidity)}
                </span>
                <span className="text-[11px] font-medium text-ink-muted">%</span>
              </>
            )}
          </p>
          <p className="mt-1.5 text-[10px] leading-snug text-ink-muted">
            {t('climate.humidityNote')}
          </p>
        </div>
      </div>
    </article>
  );
}
