'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  Clock,
  Droplets,
  FlaskConical,
  Leaf,
  Radio,
  Sprout,
  Thermometer,
  TriangleAlert,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import ControlPanel from '@/components/ControlPanel';
import MetricCard from '@/components/MetricCard';
import ModelViewer3D from '@/components/ModelViewer3D';
import TelemetryChart from '@/components/TelemetryChart';
import UserSessionBadge from '@/components/UserSessionBadge';
import type { ControlPayload, TelemetryResponse } from '@/lib/types';
import { cn, formatClock, formatNumber, formatRelative } from '@/lib/utils';

type CommandBody = Pick<ControlPayload, 'command' | 'mode' | 'pump' | 'pwm_speed'>;
type Toast = { type: 'success' | 'error'; message: string } | null;

interface DashboardProps {
  sessionId: string;
  expiresAt: number;
  hasModel: boolean;
}

export default function Dashboard({ sessionId, expiresAt, hasModel }: DashboardProps) {
  const router = useRouter();
  const [data, setData] = useState<TelemetryResponse | null>(null);
  const [online, setOnline] = useState(true);
  const [lastSync, setLastSync] = useState(0);
  const [busyCommand, setBusyCommand] = useState<string | null>(null);
  const [toast, setToast] = useState<Toast>(null);
  const [now, setNow] = useState(0);
  const mounted = useRef(true);

  const fetchTelemetry = useCallback(async () => {
    try {
      const response = await fetch('/api/telemetry', { cache: 'no-store' });
      if (response.status === 401) {
        router.replace('/login?reason=session_expired');
        return;
      }
      if (!response.ok) throw new Error('Telemetry request failed');
      const payload = (await response.json()) as TelemetryResponse;
      if (!mounted.current) return;
      setData(payload);
      setOnline(true);
      setLastSync(Date.now());
    } catch {
      if (mounted.current) setOnline(false);
    }
  }, [router]);

  useEffect(() => {
    mounted.current = true;
    setNow(Date.now());
    void fetchTelemetry();
    const poll = setInterval(() => void fetchTelemetry(), 5_000);
    const clock = setInterval(() => setNow(Date.now()), 1_000);
    return () => {
      mounted.current = false;
      clearInterval(poll);
      clearInterval(clock);
    };
  }, [fetchTelemetry]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 4_000);
    return () => clearTimeout(timer);
  }, [toast]);

  const latest = data?.latest;
  const simulator = data?.source === 'simulator';

  const sendCommand = useCallback(
    async (body: CommandBody): Promise<boolean> => {
      setBusyCommand(body.command);
      try {
        const response = await fetch('/api/control', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        });
        if (response.status === 401) {
          router.replace('/login?reason=session_expired');
          return false;
        }
        const payload = (await response.json()) as {
          ok?: boolean;
          demo?: boolean;
          error?: string;
        };
        if (!response.ok || !payload.ok) {
          setToast({ type: 'error', message: payload.error ?? 'Perintah gagal dikirim.' });
          return false;
        }

        setData((previous) => {
          if (!previous) return previous;
          const next = { ...previous.latest };
          if (body.command === 'SET_MODE' && body.mode) next.mode = body.mode;
          if (body.command === 'SET_PUMP' && body.pump) next.pump_status = body.pump;
          if (body.command === 'SET_PWM' && body.pwm_speed) next.pwm_speed = body.pwm_speed;
          return { ...previous, latest: next };
        });

        setToast({
          type: 'success',
          message: payload.demo
            ? 'Mode simulasi: perintah diterapkan pada simulator.'
            : 'Perintah terkirim ke unit SPAISY.',
        });
        void fetchTelemetry();
        return true;
      } catch {
        setToast({ type: 'error', message: 'Tidak dapat menghubungi server kontrol.' });
        return false;
      } finally {
        if (mounted.current) setBusyCommand(null);
      }
    },
    [fetchTelemetry, router],
  );

  const headerStatus = useMemo(() => {
    if (!online) {
      return {
        label: 'Terputus',
        dot: 'bg-rose-400',
        ring: 'bg-rose-400/60',
        pill: 'border-rose-400/30 bg-rose-500/15 text-rose-200',
        Icon: WifiOff,
      };
    }
    if (simulator) {
      return {
        label: 'Simulasi',
        dot: 'bg-emerald-400',
        ring: 'bg-emerald-400/60',
        pill: 'border-emerald-400/30 bg-emerald-500/15 text-emerald-200',
        Icon: Radio,
      };
    }
    if (data?.stale) {
      return {
        label: 'Data Tertunda',
        dot: 'bg-amber-400',
        ring: 'bg-amber-400/60',
        pill: 'border-amber-300/30 bg-amber-400/15 text-amber-200',
        Icon: Radio,
      };
    }
    return {
      label: 'Live',
      dot: 'bg-emerald-400',
      ring: 'bg-emerald-400/60',
      pill: 'border-emerald-400/30 bg-emerald-500/15 text-emerald-200',
      Icon: Wifi,
    };
  }, [data?.stale, online, simulator]);

  const StatusIcon = headerStatus.Icon;

  return (
    <div className="relative min-h-screen overflow-hidden">
      <Leaf
        aria-hidden
        strokeWidth={1}
        className="pointer-events-none fixed -right-8 -top-8 z-0 h-64 w-64 rotate-45 text-emerald-300/10 blur-[0.5px] sm:h-80 sm:w-80"
      />
      <Sprout
        aria-hidden
        strokeWidth={1}
        className="pointer-events-none fixed -bottom-10 -left-10 z-0 h-64 w-64 -rotate-12 text-emerald-300/10 blur-[0.5px] sm:h-80 sm:w-80"
      />

      <header className="sticky top-0 z-40 border-b border-white/10 bg-slate-950/50 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-300/30 bg-emerald-500/15 p-2 text-emerald-300 shadow-lg shadow-emerald-950/30">
              <Leaf className="h-5 w-5" />
              <span className="absolute -right-1 -top-1 flex h-3 w-3">
                <span className="absolute inline-flex h-full w-full animate-pulse-ring rounded-full bg-emerald-400/70" />
                <span className="relative inline-flex h-3 w-3 rounded-full border-2 border-slate-950 bg-emerald-400" />
              </span>
            </div>
            <div>
              <p className="text-sm font-semibold tracking-tight text-white">SPAISY</p>
              <p className="text-[10px] uppercase tracking-[0.22em] text-emerald-200/70">Sprayer Automatic System</p>
            </div>
          </div>

          <div className="ml-auto flex items-center gap-2">
            <span
              className={cn(
                'inline-flex items-center gap-2 rounded-full border px-3 py-2 text-[11px] font-semibold uppercase tracking-wider shadow-lg shadow-black/20 backdrop-blur-md',
                headerStatus.pill,
              )}
            >
              <span className="relative flex h-2 w-2">
                {online && (
                  <span className={cn('absolute inline-flex h-full w-full animate-ping rounded-full', headerStatus.ring)} />
                )}
                <span className={cn('relative inline-flex h-2 w-2 rounded-full', headerStatus.dot)} />
              </span>
              <StatusIcon className="h-3 w-3" />
              {headerStatus.label}
            </span>
            <UserSessionBadge shortId={sessionId} expiresAt={expiresAt} />
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="hud-label text-emerald-300/80">Pusat Kontrol Langsung</p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-white sm:text-3xl">Dasbor Telemetri</h1>
            <p className="mt-1 text-xs text-slate-300">
              Sistem Otomatisasi Penyemprotan Pestisida Lahan SIKAP — SMAN 1 Kepanjen
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="chip font-mono">
              <Clock className="h-3 w-3 text-emerald-300" />
              {formatClock(now)}
            </span>
            <span className="chip">
              <Activity className="h-3 w-3 text-emerald-300" />
              Sinkron {lastSync ? formatRelative(lastSync, now) : '—'}
            </span>
          </div>
        </div>

        {!online && (
          <div className="flex items-start gap-2.5 rounded-2xl border border-rose-400/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-200 backdrop-blur-md">
            <WifiOff className="mt-0.5 h-4 w-4 shrink-0" />
            <p>Koneksi ke server terputus. Menampilkan data terakhir dan mencoba ulang setiap 5 detik.</p>
          </div>
        )}

        {online && simulator && (
          <div className="flex items-start gap-2.5 rounded-2xl border border-amber-300/30 bg-amber-400/10 px-4 py-3 text-xs text-amber-100 backdrop-blur-md">
            <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" />
            <p>
              <span className="font-semibold text-amber-200">Mode simulasi aktif.</span> Kredensial MQTT/Redis belum
              diatur, jadi data yang tampil adalah contoh. Isi{' '}
              <span className="rounded bg-white/10 px-1 font-mono">.env.local</span> untuk menghubungkan perangkat
              sungguhan.
            </p>
          </div>
        )}

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
          <MetricCard
            label="Suhu Udara"
            sublabel="Air temperature"
            value={formatNumber(latest?.temp)}
            unit="°C"
            icon={Thermometer}
            hint="Rentang kerja optimal 24 – 34 °C"
            delay={0}
          />
          <MetricCard
            label="Kelembapan Udara"
            sublabel="Air humidity"
            value={formatNumber(latest?.hum_air)}
            unit="%"
            icon={Droplets}
            hint="Kelembapan relatif di sekitar unit"
            delay={0.05}
          />
          <MetricCard
            label="Kelembapan Tanah"
            sublabel="Soil moisture"
            value={formatNumber(latest?.hum_soil)}
            unit="%"
            icon={Sprout}
            hint="Irigasi otomatis aktif di bawah 34%"
            meter={latest?.hum_soil}
            delay={0.1}
          />
          <MetricCard
            label="Level Tangki"
            sublabel="Biopesticide tank"
            value={formatNumber(latest?.tank_level)}
            unit="%"
            icon={FlaskConical}
            hint="Isi ulang bila level di bawah 15%"
            meter={latest?.tank_level}
            delay={0.15}
          />
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <ControlPanel
            mode={latest?.mode ?? 'AUTO'}
            pump={latest?.pump_status ?? 'OFF'}
            pwm={latest?.pwm_speed ?? 100}
            busyCommand={busyCommand}
            onCommand={sendCommand}
          />
          <ModelViewer3D
            hasModel={hasModel}
            tankLevel={latest?.tank_level ?? 0}
            pumpOn={latest?.pump_status === 'ON'}
            mode={latest?.mode ?? 'AUTO'}
          />
        </div>

        <TelemetryChart history={data?.history ?? []} />

        <footer className="flex flex-wrap items-center justify-between gap-2 pb-4 pt-2 text-[11px] text-slate-400">
          <div className="space-y-0.5">
            <p className="font-medium text-slate-300">SPAISY · Sprayer Automatic System</p>
            <p>Tim Peneliti XI-4 SMAN 1 Kepanjen</p>
          </div>
          <p>
            Sumber data:{' '}
            <span className={simulator ? 'text-amber-300' : 'text-emerald-300'}>
              {simulator ? 'Simulator' : 'HiveMQ / Telemetry cache'}
            </span>
          </p>
        </footer>
      </main>

      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.97 }}
            className={cn(
              'fixed bottom-5 right-5 z-50 flex max-w-sm items-start gap-2.5 rounded-2xl border px-4 py-3 text-xs shadow-xl backdrop-blur-md',
              toast.type === 'success'
                ? 'border-emerald-300/30 bg-emerald-950/80 text-slate-100 shadow-black/30'
                : 'border-rose-400/30 bg-rose-950/80 text-rose-100 shadow-black/30',
            )}
            role="status"
          >
            <span
              className={cn(
                'mt-1 h-1.5 w-1.5 shrink-0 rounded-full',
                toast.type === 'success' ? 'bg-emerald-400' : 'bg-rose-400',
              )}
            />
            <p className="leading-relaxed">{toast.message}</p>
            <button type="button" onClick={() => setToast(null)} className="ml-1 text-slate-400 hover:text-white">
              <X className="h-3.5 w-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
