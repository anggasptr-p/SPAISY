'use client';

import { useEffect, useState } from 'react';
import { Cpu, Gauge, Power, SlidersHorizontal } from 'lucide-react';
import type { ControlPayload, DeviceMode, PumpStatus } from '@/lib/types';
import { clamp, cn } from '@/lib/utils';

type CommandBody = Pick<ControlPayload, 'command' | 'mode' | 'pump' | 'pwm_speed'>;

interface ControlPanelProps {
  mode: DeviceMode;
  pump: PumpStatus;
  pwm: number;
  busyCommand: string | null;
  onCommand: (body: CommandBody) => Promise<boolean>;
}

export default function ControlPanel({ mode, pump, pwm, busyCommand, onCommand }: ControlPanelProps) {
  const [pwmDraft, setPwmDraft] = useState(pwm);
  const [pwmDirty, setPwmDirty] = useState(false);

  useEffect(() => {
    if (!pwmDirty) setPwmDraft(pwm);
  }, [pwm, pwmDirty]);

  const busy = busyCommand !== null;
  const isAuto = mode === 'AUTO';

  async function changeMode(next: DeviceMode) {
    if (next === mode || busy) return;
    await onCommand({ command: 'SET_MODE', mode: next });
  }

  async function togglePump() {
    if (busy || isAuto) return;
    await onCommand({ command: 'SET_PUMP', pump: pump === 'ON' ? 'OFF' : 'ON' });
  }

  async function applyPwm() {
    if (busy) return;
    const ok = await onCommand({ command: 'SET_PWM', pwm_speed: clamp(Math.round(pwmDraft), 50, 100) });
    if (ok) setPwmDirty(false);
  }

  return (
    <section className="glass-panel-emerald flex h-full flex-col">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-4">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-300/25 bg-emerald-500/15 text-emerald-300">
            <SlidersHorizontal className="h-4 w-4" />
          </span>
          <div>
            <h2 className="text-sm font-semibold text-white">Panel Kontrol</h2>
            <p className="text-[11px] text-slate-400">Topik perintah: allio/control</p>
          </div>
        </div>
        <span
          className={cn(
            'chip',
            isAuto
              ? 'border-emerald-400/30 bg-emerald-500/15 text-emerald-200'
              : 'border-amber-300/30 bg-amber-400/15 text-amber-200',
          )}
        >
          <Cpu className="h-3 w-3" />
          {mode}
        </span>
      </header>

      <div className="flex flex-1 flex-col gap-6 p-5">
        {/* Mode selector */}
        <div>
          <div className="flex items-center justify-between">
            <label className="hud-label">Mode Operasi</label>
            <span className="text-[11px] text-slate-400">{isAuto ? 'Otomatis oleh ESP32' : 'Kontrol manual'}</span>
          </div>
          <div className="mt-2.5 grid grid-cols-2 gap-1 rounded-2xl border border-white/10 bg-white/5 p-1.5">
            {(['AUTO', 'MANUAL'] as DeviceMode[]).map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => changeMode(option)}
                disabled={busy}
                aria-pressed={mode === option}
                className={cn(
                  'rounded-xl px-3 py-2.5 text-xs font-semibold tracking-wide transition duration-200',
                  mode === option
                    ? 'bg-emerald-500 text-emerald-950 shadow-lg shadow-emerald-500/25'
                    : 'text-slate-300 hover:bg-white/10 hover:text-white',
                  busy && 'cursor-wait',
                )}
              >
                {option}
              </button>
            ))}
          </div>
          <p className="mt-2 text-[11px] leading-relaxed text-slate-300/80">
            {isAuto
              ? 'Pompa dikendalikan otomatis berdasarkan ambang kelembapan tanah.'
              : 'Pompa dan kecepatan PWM dapat diatur langsung dari dashboard.'}
          </p>
        </div>

        {/* Pump switch */}
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span
                className={cn(
                  'flex h-10 w-10 items-center justify-center rounded-xl border transition',
                  pump === 'ON'
                    ? 'border-emerald-300/30 bg-emerald-500/20 text-emerald-300'
                    : 'border-white/10 bg-white/5 text-slate-400',
                )}
              >
                <Power className="h-5 w-5" />
              </span>
              <div>
                <p className="text-sm font-semibold text-white">Pompa Biopestisida</p>
                <p className="text-[11px] text-slate-300/80">
                  Status:{' '}
                  <span className={pump === 'ON' ? 'font-semibold text-emerald-300' : 'text-slate-400'}>{pump}</span>
                </p>
              </div>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={pump === 'ON'}
              aria-label="Saklar pompa"
              onClick={togglePump}
              disabled={busy || isAuto}
              className={cn(
                'inline-flex min-w-[96px] shrink-0 items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-semibold transition duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/60',
                pump === 'ON'
                  ? 'bg-emerald-500 text-emerald-950 shadow-lg shadow-emerald-500/30 animate-pulse'
                  : 'bg-white/10 text-slate-200 hover:bg-white/20',
                (busy || isAuto) && 'cursor-not-allowed opacity-50',
              )}
            >
              <Power className="h-4 w-4" />
              {pump === 'ON' ? 'ON' : 'OFF'}
            </button>
          </div>
          {isAuto && (
            <p className="mt-3 text-[11px] text-slate-400">
              Ubah ke MANUAL untuk menyalakan atau mematikan pompa secara langsung.
            </p>
          )}
        </div>

        {/* PWM slider */}
        <div>
          <div className="flex items-center justify-between">
            <label htmlFor="pwm" className="hud-label flex items-center gap-1.5">
              <Gauge className="h-3.5 w-3.5" />
              Kecepatan PWM
            </label>
            <span className="rounded-lg border border-emerald-300/30 bg-emerald-500/15 px-3 py-1 font-mono text-sm font-semibold text-emerald-200">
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
            disabled={busy}
            onChange={(event) => {
              setPwmDraft(Number(event.target.value));
              setPwmDirty(true);
            }}
            className="spaisy-range mt-4 accent-emerald-400"
            style={{ ['--fill' as string]: `${((pwmDraft - 50) / 50) * 100}%` }}
          />
          <div className="mt-1.5 flex justify-between font-mono text-[10px] text-slate-400">
            <span>50%</span>
            <span>75%</span>
            <span>100%</span>
          </div>

          <div className="mt-3 flex items-center justify-between gap-3">
            <p className="text-[11px] leading-relaxed text-slate-300/80">
              Atur debit pipa untuk eksperimen. Nilai aktif: <span className="text-white">{pwm}%</span>
            </p>
            <button
              type="button"
              onClick={applyPwm}
              disabled={busy || !pwmDirty}
              className="btn-primary shrink-0 px-3 py-2 text-xs"
            >
              {busyCommand === 'SET_PWM' ? 'Mengirim…' : 'Terapkan'}
            </button>
          </div>
        </div>
      </div>

      <footer className="border-t border-white/10 px-5 py-3">
        <p className="text-[10px] leading-relaxed text-slate-400">
          Perintah ditandatangani dengan ID sesi aktif dan dikirim via MQTT QoS 1.
        </p>
      </footer>
    </section>
  );
}
