'use client';

import { useId, useMemo } from 'react';
import { Activity } from 'lucide-react';
import { SOIL_THRESHOLD } from '@/lib/constants';
import { useLanguage } from '@/lib/i18n';
import type { Telemetry } from '@/lib/types';
import { formatClock } from '@/lib/utils';

interface TelemetryChartProps {
  history: Telemetry[];
  loading?: boolean;
  className?: string;
}

const WIDTH = 640;
const HEIGHT = 220;
const PAD_X = 14;
const PAD_TOP = 16;
const PAD_BOTTOM = 22;

export default function TelemetryChart({
  history,
  loading = false,
  className,
}: TelemetryChartProps) {
  const { t, lang } = useLanguage();
  const rawId = useId();
  const gradientId = `soil-fill-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;

  const samples = useMemo(() => history.slice(-60), [history]);

  const geometry = useMemo(() => {
    if (samples.length === 0) return null;

    const innerW = WIDTH - PAD_X * 2;
    const innerH = HEIGHT - PAD_TOP - PAD_BOTTOM;
    const x = (index: number) =>
      samples.length === 1 ? PAD_X + innerW / 2 : PAD_X + (index / (samples.length - 1)) * innerW;
    const y = (value: number) => PAD_TOP + innerH - (Math.max(0, Math.min(100, value)) / 100) * innerH;

    const points = samples.map((sample, index) => `${x(index)},${y(sample.hum_soil)}`);
    const area =
      samples.length > 1
        ? `M ${x(0)},${PAD_TOP + innerH} L ${points.join(' L ')} L ${x(samples.length - 1)},${PAD_TOP + innerH} Z`
        : null;
    const sprayMarks = samples
      .map((sample, index) => ({ sample, x: x(index) }))
      .filter(({ sample }) => sample.pump_status === 'ON');

    return {
      line: points.join(' L '),
      area,
      sprayMarks,
      thresholdY: y(SOIL_THRESHOLD),
      firstLabel: formatClock(samples[0].timestamp, lang),
      lastLabel: formatClock(samples[samples.length - 1].timestamp, lang),
    };
  }, [samples, lang]);

  const hasSamples = samples.length > 1;

  return (
    <section
      aria-labelledby="chart-title"
      className={`card flex flex-col p-4 sm:p-5 ${className ?? ''}`}
    >
      <header className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex items-start gap-2.5">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand/10 text-brand-ink">
            <Activity aria-hidden className="h-[18px] w-[18px]" strokeWidth={1.9} />
          </span>
          <div>
            <h2 id="chart-title" className="text-sm font-semibold leading-tight text-ink">
              {t('chart.title')}
            </h2>
            <p className="mt-0.5 text-[11px] tabular-nums text-ink-muted">
              {loading
                ? t('common.loading')
                : t('chart.subtitle', { count: samples.length })}
            </p>
          </div>
        </div>

        <ul className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-ink-muted">
          <li className="inline-flex items-center gap-1.5">
            <span aria-hidden className="h-0.5 w-4 rounded-full bg-brand" />
            {t('chart.legend.soil')}
          </li>
          <li className="inline-flex items-center gap-1.5">
            <span aria-hidden className="h-2 w-1.5 rounded-sm bg-warn" />
            {t('chart.legend.spray')}
          </li>
          <li className="inline-flex items-center gap-1.5">
            <span aria-hidden className="w-4 border-t border-dashed border-ink-muted" />
            {t('chart.legend.threshold')}
          </li>
        </ul>
      </header>

      <div className="mt-3 min-w-0 flex-1">
        {loading ? (
          <div aria-hidden className="h-[188px] rounded-xl border border-line bg-raised" />
        ) : hasSamples && geometry ? (
          <div>
            <div role="img" aria-label={t('chart.aria')} className="w-full">
              <svg
                viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
                preserveAspectRatio="none"
                className="h-[188px] w-full sm:h-[210px]"
              >
                <defs>
                  <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="rgb(var(--brand))" stopOpacity="0.28" />
                    <stop offset="100%" stopColor="rgb(var(--brand))" stopOpacity="0" />
                  </linearGradient>
                </defs>

                {[0, 25, 50, 75, 100].map((tick) => {
                  const y =
                    PAD_TOP +
                    (HEIGHT - PAD_TOP - PAD_BOTTOM) -
                    (tick / 100) * (HEIGHT - PAD_TOP - PAD_BOTTOM);
                  return (
                    <line
                      key={tick}
                      x1={PAD_X}
                      x2={WIDTH - PAD_X}
                      y1={y}
                      y2={y}
                      stroke="rgb(var(--line))"
                      strokeWidth="1"
                      strokeDasharray="3 6"
                    />
                  );
                })}

                <line
                  x1={PAD_X}
                  x2={WIDTH - PAD_X}
                  y1={geometry.thresholdY}
                  y2={geometry.thresholdY}
                  stroke="rgb(var(--ink-muted))"
                  strokeWidth="1"
                  strokeDasharray="5 5"
                  opacity="0.65"
                />

                {geometry.area && <path d={geometry.area} fill={`url(#${gradientId})`} />}

                {geometry.sprayMarks.map((mark) => (
                  <line
                    key={mark.sample.timestamp}
                    x1={mark.x}
                    x2={mark.x}
                    y1={PAD_TOP}
                    y2={HEIGHT - PAD_BOTTOM}
                    stroke="rgb(var(--warn))"
                    strokeWidth="2"
                    opacity="0.35"
                  />
                ))}

                <path
                  d={`M ${geometry.line}`}
                  fill="none"
                  stroke="rgb(var(--brand))"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  vectorEffect="non-scaling-stroke"
                />
              </svg>
            </div>

            <div className="mt-1 flex justify-between font-mono text-[10px] tabular-nums text-ink-muted">
              <span>{geometry.firstLabel}</span>
              <span>{geometry.lastLabel}</span>
            </div>
          </div>
        ) : (
          <div className="flex h-[188px] flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-line bg-raised px-6 text-center sm:h-[210px]">
            <Activity aria-hidden className="h-6 w-6 text-brand/60" />
            <p className="text-sm font-medium text-ink-soft">{t('chart.empty')}</p>
            <p className="max-w-xs text-[11px] leading-relaxed text-ink-muted">
              {t('chart.emptyBody')}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
