'use client';

import { motion } from 'framer-motion';
import { Leaf, type LucideIcon } from 'lucide-react';

interface MetricCardProps {
  label: string;
  sublabel: string;
  value: string;
  unit: string;
  icon: LucideIcon;
  hint: string;
  meter?: number;
  delay?: number;
}

export default function MetricCard({
  label,
  sublabel,
  value,
  unit,
  icon: Icon,
  hint,
  meter,
  delay = 0,
}: MetricCardProps) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay, ease: 'easeOut' }}
      className="glass-panel group relative overflow-hidden p-5"
    >
      <div className="pointer-events-none absolute -right-10 -top-12 h-28 w-28 rounded-full bg-emerald-400/20 blur-2xl transition-opacity duration-500 group-hover:opacity-80" />
      <Leaf
        aria-hidden
        strokeWidth={1}
        className="pointer-events-none absolute -bottom-4 -right-3 h-24 w-24 text-emerald-300/5 transition-colors duration-500 group-hover:text-emerald-300/10"
      />

      <div className="relative flex items-start justify-between gap-3">
        <div>
          <p className="hud-label">{label}</p>
          <p className="mt-1 text-[11px] text-slate-400">{sublabel}</p>
        </div>
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-emerald-300/25 bg-emerald-500/15 p-2.5 text-emerald-300">
          <Icon className="h-5 w-5" strokeWidth={2} />
        </span>
      </div>

      <div className="relative mt-5 flex items-end gap-1.5">
        <span className="text-3xl font-bold tabular-nums tracking-tight text-white">{value}</span>
        <span className="mb-1 text-sm font-medium text-slate-400">{unit}</span>
      </div>

      {meter !== undefined && (
        <div className="relative mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.5)] transition-[width] duration-700 ease-out"
            style={{ width: `${Math.max(0, Math.min(100, meter))}%` }}
          />
        </div>
      )}

      <p className="relative mt-3 text-[11px] leading-relaxed text-slate-300/80">{hint}</p>
    </motion.article>
  );
}
