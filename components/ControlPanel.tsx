'use client';

import { useEffect, useState } from 'react';
import { Cpu, Gauge, Power, SlidersHorizontal, TriangleAlert } from 'lucide-react';
import type { ControlPayload, DeviceMode, PumpStatus } from '@/lib/types';
import { clamp, cn } from '@/lib/utils';

type CommandBody = Pick<ControlPayload, 'command' | 'mode' | 'pump' | 'pwm_speed'>;

interface ControlPanelProps {
  mode: DeviceMode;
  pump: PumpStatus;
  pwm: number;
  busyCommand: string | null;
  onCommand: (body: CommandBody) => Promise<boolean>;
  loading?: boolean;
  awaiting?: boolean;
}

export default function ControlPanel({
  mode,
  pump,
  pwm,
  busyCommand,
  onCommand,
  loading = false,
  awaiting = false,
}: ControlPanelProps) {
  const [pwmDraft, setPwmDraft] = useState(pwm);
  const [pwmDirty, setPwmDirty] = useState(false);

  useEffect(() => {
    if (!pwmDirty) setPwmDraft(pwm);
  }, [pwm, pwmDirty]);

  const busy = busyCommand !== null;
  const locked = busy || loading;
  const isAuto = mode === 'AUTO';
  const pumpOn = pump === 'ON';

  async function changeMode(next: DeviceMode) {
    if (next === mode || locked) return;
    await onCommand({ command: 'SET_MODE', mode: next });
  }

  async function togglePump() {
    if (locked || isAuto) return;
    await onCommand({ command: 'SET_PUMP', pump: pumpOn ? 'OFF' : 'ON' });
  }

  async function applyPwm() {
    if (locked) return;
    const ok = await onCommand({ command: 'SET_PWM', pwm_speed: clamp(Math.round(pwmDraft), 50, 100) });
    if (ok) setPwmDirty(false);
  }

  return (
    <section
      className="card overflow-hidden"
      aria-labelledby="control-title"
      aria-busy={loading || undefined}
    >
      <header className="card-head">
        <div className="flex items-center gap-2.5">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-leaf-50 text-leaf-700">
            <SlidersHorizontal aria-hidden className="h-4 w-4" strokeWidth={1.9} />
          </span>
          <div>
            <h2 id="control-title" className="text-sm font-semibold text-ink">
              Panel kontrol
            </h2>
            <p className="text-[11px] text-ink-muted">Topik perintah allio/control</p>
          </div>
        </div>
        <span className="chip">
          <Cpu aria-hidden className="h-3 w-3" />
          {loading ? <span aria-hidden className="skeleton h-2.5 w-8" /> : mode}
        </span>
      </header>

      <div className="space-y-5 p-4 sm:p-5">
        {/* The single action this screen exists for: run the pump. */}
        <div className="rounded-xl border border-paper-300 bg-paper-100 p-3.5 sm:p-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="field-label">Pompa biopestisida</p>
              <p className="mt-1 text-sm text-ink-soft">
                Status:{' '}
                {loading ? (
                  <span aria-hidden className="skeleton inline-block h-3 w-14 align-middle" />
                ) : (
                  <span className={cn('font-semibold', pumpOn ? 'text-leaf-700' : 'text-ink-muted')}>
                    {pumpOn ? 'menyala' : 'mati'}
                  </span>
                )}
              </p>
            </div>
            <span
              aria-hidden
              className={cn(
                'grid h-10 w-10 place-items-center rounded-lg border',
                pumpOn
                  ? 'border-leaf-300 bg-leaf-50 text-leaf-700'
                  : 'border-paper-300 bg-paper-50 text-ink-muted',
              )}
            >
              <Power className="h-5 w-5" strokeWidth={1.9} />
            </span>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={pumpOn}
            aria-label="Saklar pompa biopestisida"
            aria-describedby={isAuto ? 'pump-auto-note' : undefined}
            onClick={togglePump}
            disabled={locked || isAuto}
            className={cn(
              'mt-3 flex min-h-[52px] w-full items-center justify-center gap-2 rounded-lg px-4 text-sm font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-leaf-600 focus-visible:ring-offset-2 focus-visible:ring-offset-paper-100 disabled:pointer-events-none',
              pumpOn
                ? 'bg-leaf-600 text-paper-50 hover:bg-leaf-700'
                : 'border border-paper-300 bg-paper-50 text-ink hover:border-leaf-300 hover:bg-leaf-50',
              (locked || isAuto) && 'opacity-50',
            )}
          >
            <Power aria-hidden className="h-4 w-4" />
            {loading
              ? 'Menunggu status…'
              : busyCommand === 'SET_PUMP'
                ? 'Mengirim…'
                : pumpOn
                  ? 'Matikan pompa'
                  : 'Nyalakan pompa'}
          </button>

          <p id="pump-auto-note" className="mt-2 text-[11px] leading-relaxed text-ink-muted">
            {isAuto
              ? 'Mode AUTO: pompa dijalankan ESP32 berdasarkan ambang kelembapan tanah. Pindah ke MANUAL untuk menyalakannya dari sini.'
              : 'Mode MANUAL: pompa hanya berubah saat kamu menekan tombol di atas.'}
          </p>

          {awaiting && !loading && (
            <p className="mt-2 flex items-start gap-1.5 text-[11px] leading-relaxed text-harvest-700">
              <TriangleAlert aria-hidden className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              Menunggu unit mengonfirmasi perintah terakhir. Nilai di atas adalah yang dikirim.
            </p>
          )}
        </div>

        <div>
          <div className="flex items-center justify-between gap-3">
            <p className="field-label">Mode operasi</p>
            <span className="text-[11px] text-ink-muted">
              {isAuto ? 'Otomatis oleh ESP32' : 'Kontrol manual'}
            </span>
          </div>
          <div className="mt-2 grid grid-cols-2 gap-1.5 rounded-xl border border-paper-300 bg-paper-100 p-1.5">
            {(['AUTO', 'MANUAL'] as DeviceMode[]).map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => changeMode(option)}
                disabled={locked}
                aria-pressed={mode === option}
                className={cn(
                  'min-h-11 rounded-lg px-3 text-xs font-semibold tracking-wide transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-leaf-600 disabled:opacity-50',
                  mode === option
                    ? 'bg-leaf-600 text-paper-50'
                    : 'text-ink-soft hover:bg-paper-50 hover:text-ink',
                )}
              >
                {option}
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between gap-3">
            <label htmlFor="pwm" className="field-label flex items-center gap-1.5">
              <Gauge aria-hidden className="h-3.5 w-3.5" />
              Kecepatan PWM
            </label>
            <span className="rounded-md border border-paper-300 bg-paper-100 px-2.5 py-1 font-mono text-sm font-semibold tabular-nums text-leaf-700">
              {pwmDraft}%
            </span>
          </div>
          <input
            id="pwm"
            type="range"
            min={50}
            max={100}
            step={5}
            value={pwmDraft}
            disabled={locked}
            aria-describedby="pwm-note"
            onChange={(event) => {
              setPwmDraft(Number(event.target.value));
              setPwmDirty(true);
            }}
            className="spaisy-range mt-2"
            style={{ ['--fill' as string]: `${((pwmDraft - 50) / 50) * 100}%` }}
          />
          <div className="flex justify-between font-mono text-[10px] text-ink-muted">
            <span>50%</span>
            <span>75%</span>
            <span>100%</span>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <p id="pwm-note" className="min-w-0 flex-1 text-[11px] leading-relaxed text-ink-muted">
              Atur debit pipa untuk eksperimen. Nilai aktif: <span className="text-ink">{pwm}%</span>
            </p>
            <button
              type="button"
              onClick={applyPwm}
              disabled={locked || !pwmDirty}
              className="btn-primary shrink-0 px-4 py-2 text-xs"
            >
              {busyCommand === 'SET_PWM' ? 'Mengirim…' : 'Terapkan'}
            </button>
          </div>
        </div>
      </div>

      <footer className="border-t border-paper-300 px-4 py-3 sm:px-5">
        <p className="text-[10px] leading-relaxed text-ink-muted">
          Perintah ditandatangani dengan ID sesi aktif dan dikirim lewat MQTT QoS 1.
        </p>
      </footer>
    </section>
  );
}
