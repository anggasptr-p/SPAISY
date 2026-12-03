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
  loading?: boolean;
}

function soilGradient(context: ScriptableContext<'line'>) {
  const { ctx, chartArea } = context.chart;
  if (!chartArea) return 'rgba(31, 111, 74, 0.12)';
  const gradient = ctx.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);
  gradient.addColorStop(0, 'rgba(31, 111, 74, 0.22)');
  gradient.addColorStop(1, 'rgba(31, 111, 74, 0)');
  return gradient;
}

export default function TelemetryChart({ history, loading = false }: TelemetryChartProps) {
  const hasSamples = history.length > 1;

  const data = useMemo(
    () => ({
      labels: history.map((sample) => formatClock(sample.timestamp)),
      datasets: [
        {
          label: 'Kelembapan tanah (%)',
          data: history.map((sample) => sample.hum_soil),
          borderColor: '#1F6F4A',
          backgroundColor: soilGradient,
          pointBackgroundColor: '#1F6F4A',
          pointBorderColor: '#FFFDF7',
          pointRadius: 0,
          pointHoverRadius: 4,
          borderWidth: 2,
          tension: 0.35,
          fill: true,
        },
        {
          label: 'Suhu udara (°C)',
          data: history.map((sample) => sample.temp),
          borderColor: '#C67328',
          backgroundColor: 'rgba(198, 115, 40, 0.06)',
          pointBackgroundColor: '#C67328',
          pointBorderColor: '#FFFDF7',
          pointRadius: 0,
          pointHoverRadius: 4,
          borderWidth: 1.75,
          borderDash: [5, 4],
          tension: 0.35,
          yAxisID: 'y1',
          fill: false,
        },
      ],
    }),
    [history],
  );

  return (
    <section className="card overflow-hidden" aria-labelledby="chart-title">
      <header className="card-head">
        <div className="flex items-center gap-2.5">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-leaf-50 text-leaf-700">
            <Activity aria-hidden className="h-4 w-4" strokeWidth={1.9} />
          </span>
          <div>
            <h2 id="chart-title" className="text-sm font-semibold text-ink">
              Tren telemetri
            </h2>
            <p className="text-[11px] text-ink-muted">Kelembapan tanah dan suhu udara, 60 sampel terakhir</p>
          </div>
        </div>
        <span className="plot-tag">
          {loading ? 'Memuat…' : hasSamples ? `${history.length} sampel` : 'Belum ada sampel'}
        </span>
      </header>

      <div className="min-w-0 px-2 pb-3 pt-2 sm:px-4">
        {loading ? (
          <div
            aria-hidden
            className="h-[220px] rounded-xl border border-paper-300 bg-paper-100/60 p-4 sm:h-[260px]"
          >
            <div className="skeleton h-full w-full rounded-lg" />
          </div>
        ) : hasSamples ? (
          <div
            role="img"
            aria-label="Grafik garis kelembapan tanah dan suhu udara pada 60 sampel terakhir"
            className="h-[220px] w-full sm:h-[260px]"
          >
            <Line
              data={data}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                animation: { duration: 300 },
                interaction: { mode: 'index', intersect: false },
                plugins: {
                  legend: {
                    position: 'top',
                    align: 'start',
                    labels: {
                      color: '#33473C',
                      usePointStyle: true,
                      pointStyle: 'line',
                      boxWidth: 18,
                      boxHeight: 6,
                      padding: 14,
                      font: { size: 10, family: 'ui-sans-serif, system-ui, sans-serif' },
                    },
                  },
                  tooltip: {
                    backgroundColor: '#FFFDF7',
                    borderColor: '#DED3BA',
                    borderWidth: 1,
                    titleColor: '#16281F',
                    bodyColor: '#33473C',
                    padding: 10,
                    cornerRadius: 8,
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
                    ticks: {
                      color: '#5C6B60',
                      maxTicksLimit: 5,
                      maxRotation: 0,
                      font: { size: 10 },
                    },
                  },
                  y: {
                    position: 'left',
                    suggestedMin: 0,
                    suggestedMax: 100,
                    grid: { color: 'rgba(22, 40, 31, 0.08)' },
                    border: { display: false },
                    ticks: {
                      color: '#5C6B60',
                      font: { size: 10 },
                      stepSize: 20,
                      callback: (value) => `${value}%`,
                    },
                  },
                  y1: {
                    position: 'right',
                    suggestedMin: 15,
                    suggestedMax: 45,
                    grid: { drawOnChartArea: false },
                    border: { display: false },
                    ticks: {
                      color: '#5C6B60',
                      font: { size: 10 },
                      callback: (value) => `${value}°`,
                    },
                  },
                },
              }}
            />
          </div>
        ) : (
          <div className="flex h-[220px] flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-paper-300 bg-paper-100/60 px-6 text-center sm:h-[260px]">
            <Activity aria-hidden className="h-6 w-6 text-leaf-300" />
            <p className="text-sm font-medium text-ink-soft">Belum ada sampel telemetri</p>
            <p className="max-w-xs text-[11px] leading-relaxed text-ink-muted">
              Grafik terisi setelah unit mengirim minimal dua sampel. Data masuk otomatis setiap 5
              detik.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
