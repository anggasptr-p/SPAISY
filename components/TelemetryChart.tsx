'use client';

import { useMemo } from 'react';
import {
  CategoryScale,
  Chart as ChartJS,
  Filler,
  Legend,
  LineElement,
  LinearScale,
  PointElement,
  Tooltip,
  type ScriptableContext,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { Activity } from 'lucide-react';
import type { Telemetry } from '@/lib/types';
import { formatClock } from '@/lib/utils';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Filler, Tooltip, Legend);

interface TelemetryChartProps {
  history: Telemetry[];
}

function emeraldGradient(context: ScriptableContext<'line'>) {
  const { ctx, chartArea } = context.chart;
  if (!chartArea) return 'rgba(52, 211, 153, 0.12)';
  const gradient = ctx.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);
  gradient.addColorStop(0, 'rgba(52, 211, 153, 0.28)');
  gradient.addColorStop(1, 'rgba(52, 211, 153, 0)');
  return gradient;
}

export default function TelemetryChart({ history }: TelemetryChartProps) {
  const data = useMemo(
    () => ({
      labels: history.map((sample) => formatClock(sample.timestamp)),
      datasets: [
        {
          label: 'Kelembapan Tanah (%)',
          data: history.map((sample) => sample.hum_soil),
          borderColor: '#34d399',
          backgroundColor: emeraldGradient,
          pointBackgroundColor: '#34d399',
          pointBorderColor: '#022c22',
          pointRadius: 0,
          pointHoverRadius: 4,
          borderWidth: 2,
          tension: 0.4,
          fill: true,
        },
        {
          label: 'Suhu Udara (°C)',
          data: history.map((sample) => sample.temp),
          borderColor: '#94a3b8',
          backgroundColor: 'rgba(148, 163, 184, 0.08)',
          pointBackgroundColor: '#94a3b8',
          pointBorderColor: '#022c22',
          pointRadius: 0,
          pointHoverRadius: 4,
          borderWidth: 2,
          borderDash: [5, 4],
          tension: 0.4,
          yAxisID: 'y1',
          fill: false,
        },
      ],
    }),
    [history],
  );

  return (
    <section className="glass-panel overflow-hidden">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-4">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-300/25 bg-emerald-500/15 text-emerald-300">
            <Activity className="h-4 w-4" />
          </span>
          <div>
            <h2 className="text-sm font-semibold text-white">Tren Telemetri</h2>
            <p className="text-[11px] text-slate-400">Suhu udara vs kelembapan tanah · 60 sampel terakhir</p>
          </div>
        </div>
        <span className="chip border-emerald-400/30 bg-emerald-500/15 text-emerald-200">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
          Real-time
        </span>
      </header>

      <div className="h-[280px] w-full px-3 pb-4 pt-3 sm:px-5">
        {history.length > 1 ? (
          <Line
            data={data}
            options={{
              responsive: true,
              maintainAspectRatio: false,
              animation: { duration: 350 },
              interaction: { mode: 'index', intersect: false },
              plugins: {
                legend: {
                  position: 'top',
                  align: 'end',
                  labels: {
                    color: '#cbd5e1',
                    usePointStyle: true,
                    boxWidth: 7,
                    boxHeight: 7,
                    padding: 16,
                    font: { size: 11 },
                  },
                },
                tooltip: {
                  backgroundColor: 'rgba(2, 44, 34, 0.95)',
                  borderColor: 'rgba(52, 211, 153, 0.4)',
                  borderWidth: 1,
                  titleColor: '#ecfdf5',
                  bodyColor: '#cbd5e1',
                  padding: 12,
                  cornerRadius: 12,
                  displayColors: true,
                  boxWidth: 7,
                  boxHeight: 7,
                  usePointStyle: true,
                },
              },
              scales: {
                x: {
                  grid: { display: false },
                  border: { display: false },
                  ticks: { color: '#94a3b8', maxTicksLimit: 6, maxRotation: 0, font: { size: 10 } },
                },
                y: {
                  position: 'left',
                  suggestedMin: 0,
                  suggestedMax: 100,
                  grid: { color: 'rgba(255, 255, 255, 0.08)' },
                  border: { display: false },
                  ticks: { color: '#94a3b8', font: { size: 10 }, stepSize: 20, callback: (v) => `${v}%` },
                },
                y1: {
                  position: 'right',
                  suggestedMin: 15,
                  suggestedMax: 45,
                  grid: { drawOnChartArea: false },
                  border: { display: false },
                  ticks: { color: '#94a3b8', font: { size: 10 }, callback: (v) => `${v}°` },
                },
              },
            }}
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-2 text-slate-400">
            <Activity className="h-7 w-7 animate-pulse text-emerald-400/70" />
            <p className="text-xs">Menunggu sampel telemetri…</p>
          </div>
        )}
      </div>
    </section>
  );
}
