'use client';

import { type LucideIcon } from 'lucide-react';

interface MetricCardProps {
  index: string;
  label: string;
  sublabel: string;
  value: string;
  unit: string;
  icon: LucideIcon;
  hint: string;
  meter?: number;
  loading?: boolean;
}

export default function MetricCard({
  index,
  label,
  sublabel,
  value,
  unit,
  icon: Icon,
  hint,
  meter,
  loading = false,
}: MetricCardProps) {
  return (
    <article className="card flex flex-col p-3.5 sm:p-4">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="plot-tag leading-snug">
            {index} · {sublabel}
          </p>
          <h3 className="mt-1 text-[13px] font-semibold leading-snug text-ink sm:text-sm">{label}</h3>
        </div>
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-leaf-50 text-leaf-700">
          <Icon aria-hidden className="h-4 w-4" strokeWidth={1.9} />
        </span>
      </div>

      <div className="mt-3 flex items-baseline gap-1" aria-hidden={loading || undefined}>
        {loading ? (
          <>
            <span className="skeleton h-8 w-[4.25rem]" />
            <span className="skeleton h-3 w-5" />
          </>
        ) : (
          <>
            <span className="font-display text-3xl leading-none tabular-nums text-ink sm:text-[2rem]">
              {value}
            </span>
            <span className="text-xs font-medium text-ink-muted">{unit}</span>
          </>
        )}
      </div>

      {meter !== undefined && loading && (
        <div aria-hidden className="mt-3 h-1.5 w-full rounded-full bg-paper-200" />
      )}

      {meter !== undefined && !loading && (
        <div
          className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-paper-300"
          role="meter"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(meter)}
          aria-label={`${label} ${Math.round(meter)}%`}
        >
          <div
            className="h-full rounded-full bg-leaf-600 transition-[width] duration-500"
            style={{ width: `${Math.max(0, Math.min(100, meter))}%` }}
          />
        </div>
      )}

      <p className="mt-3 text-[11px] leading-relaxed text-ink-muted">{hint}</p>
    </article>
  );
}
