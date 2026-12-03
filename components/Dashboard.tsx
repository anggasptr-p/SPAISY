'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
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
import type { ControlPayload, Telemetry, TelemetryResponse } from '@/lib/types';
import { cn, formatClock, formatNumber, formatRelative } from '@/lib/utils';

type CommandBody = Pick<ControlPayload, 'command' | 'mode' | 'pump' | 'pwm_speed'>;
type Toast = { type: 'success' | 'error'; message: string } | null;

/** Commanded values held in the UI until the unit reports a newer frame. */
type PendingControl = {
  patch: Partial<Pick<Telemetry, 'mode' | 'pump_status' | 'pwm_speed'>>;
  baseline: number | null;
};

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
  const [pendingControl, setPendingControl] = useState<PendingControl | null>(null);
  const pendingControlRef = useRef<PendingControl | null>(null);
  const latestTimestampRef = useRef<number | null>(null);
  const mounted = useRef(true);

  const rememberPendingControl = useCallback((next: PendingControl | null) => {
    pendingControlRef.current = next;
    setPendingControl(next);
  }, []);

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
      latestTimestampRef.current = payload.latest.timestamp;
      // A new device frame supersedes whatever was commanded; the same frame does not.
      const pending = pendingControlRef.current;
      if (pending && payload.latest.timestamp !== pending.baseline) rememberPendingControl(null);
    } catch {
      if (mounted.current) setOnline(false);
    }
  }, [rememberPendingControl, router]);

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

  const latest = data?.latest
    ? pendingControl
      ? { ...data.latest, ...pendingControl.patch }
      : data.latest
    : null;
  const simulator = data?.source === 'simulator';
  // Skeleton only while the first poll is in flight; a failed first poll falls back to the offline banner.
  const loading = data === null && online;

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

        const patch: PendingControl['patch'] = {};
        if (body.command === 'SET_MODE' && body.mode) patch.mode = body.mode;
        if (body.command === 'SET_PUMP' && body.pump) patch.pump_status = body.pump;
        if (body.command === 'SET_PWM' && body.pwm_speed) patch.pwm_speed = body.pwm_speed;
        rememberPendingControl({
          patch: { ...(pendingControlRef.current?.patch ?? {}), ...patch },
          baseline: pendingControlRef.current?.baseline ?? latestTimestampRef.current,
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
    [fetchTelemetry, rememberPendingControl, router],
  );

  const headerStatus = useMemo(() => {
    if (!online) {
      return {
        label: 'Terputus',
        dot: 'bg-harvest-500',
        pill: 'border-harvest-300 bg-harvest-100 text-harvest-700',
        Icon: WifiOff,
      };
    }
    if (!data) {
      return {
        label: 'Menghubungkan',
        dot: 'bg-ink-muted/50',
        pill: 'border-paper-300 bg-paper-100 text-ink-soft',
        Icon: Radio,
      };
    }
    if (simulator) {
      return {
        label: 'Simulasi',
        dot: 'bg-harvest-500',
        pill: 'border-harvest-300 bg-harvest-100 text-harvest-700',
        Icon: Radio,
      };
    }
    if (data?.stale) {
      return {
        label: 'Data tertunda',
        dot: 'bg-harvest-400',
        pill: 'border-harvest-300 bg-harvest-100 text-harvest-700',
        Icon: Radio,
      };
    }
    return {
      label: 'Live',
      dot: 'bg-leaf-600',
      pill: 'border-leaf-300 bg-leaf-50 text-leaf-700',
      Icon: Wifi,
    };
  }, [data, online, simulator]);

  const StatusIcon = headerStatus.Icon;

  return (
    <div className="min-h-dvh">
      <header className="sticky top-0 z-40 border-b border-paper-300/80 bg-paper-50/95 backdrop-blur-sm">
        <div className="page-wrap flex items-center gap-3 py-2.5 sm:py-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-leaf-900 text-leaf-100">
              <Leaf aria-hidden className="h-[18px] w-[18px]" strokeWidth={1.75} />
            </span>
            <div className="min-w-0">
              <p className="font-display text-base leading-none text-ink">SPAISY</p>
              <p className="mt-1 truncate text-[10px] uppercase tracking-[0.14em] text-ink-muted">
                Sprayer Automatic System
              </p>
            </div>
          </div>

          <div className="ml-auto flex items-center gap-2">
            <span
              role="status"
              aria-live="polite"
              className={cn(
                'inline-flex min-h-8 items-center gap-1.5 rounded-md border px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.08em] sm:text-[11px]',
                headerStatus.pill,
              )}
            >
              <span className={cn('h-1.5 w-1.5 shrink-0 rounded-full', headerStatus.dot)} />
              <StatusIcon aria-hidden className="h-3 w-3 shrink-0" />
              {headerStatus.label}
            </span>
            <UserSessionBadge shortId={sessionId} expiresAt={expiresAt} />
          </div>
        </div>
      </header>

      <main>
        {/* Field band: the same SIKAP sunset, art-directed so the sun and horizon survive a phone crop. */}
        <section className="relative isolate overflow-hidden" aria-labelledby="dashboard-title">
          <img
            src="/sikap-bg.jpg"
            alt=""
            width={1920}
            height={1080}
            fetchPriority="high"
            decoding="async"
            className="h-48 w-full object-cover object-[50%_62%] sm:h-56 lg:h-64 lg:object-[50%_56%]"
          />
          <div
            aria-hidden
            className="absolute inset-0 bg-gradient-to-t from-leaf-900 via-leaf-900/55 to-leaf-900/10"
          />
          <div className="absolute inset-x-0 bottom-0">
            <div className="page-wrap pb-4 pt-14 sm:pb-6">
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-paper-200/80">
                Lahan SIKAP · SMAN 1 Kepanjen
              </p>
              <h1
                id="dashboard-title"
                className="mt-1 text-[clamp(1.55rem,6vw,2.5rem)] leading-tight text-paper-50"
              >
                Dasbor Telemetri
              </h1>
              <p className="mt-1 max-w-md text-xs leading-relaxed text-paper-200/85 sm:text-sm">
                Otomatisasi penyemprotan biopestisida, dipantau langsung dari unit ESP32.
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-paper-200/85">
                <span className="inline-flex items-center gap-1.5">
                  <Clock aria-hidden className="h-3.5 w-3.5" />
                  <span className="tabular-nums">{now ? formatClock(now) : '--:--:--'}</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Radio aria-hidden className="h-3.5 w-3.5" />
                  Sinkron {lastSync ? formatRelative(lastSync, now) : 'belum ada'}
                </span>
              </div>
            </div>
          </div>
        </section>

        <div className="page-wrap space-y-6 py-6 sm:space-y-8 sm:py-8">
          {loading && (
            <p role="status" className="sr-only">
              Memuat data telemetri dari unit SPAISY.
            </p>
          )}

          {!online && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-harvest-300 bg-harvest-100 px-4 py-3 text-xs leading-relaxed text-harvest-700"
            >
              <WifiOff aria-hidden className="mt-0.5 h-4 w-4 shrink-0" />
              <p>
                Koneksi ke server terputus. Nilai di bawah adalah data terakhir yang tersimpan, dan
                sistem mencoba ulang setiap 5 detik.
              </p>
            </div>
          )}

          {online && simulator && (
            <div className="flex items-start gap-2.5 rounded-xl border border-harvest-300 bg-harvest-100 px-4 py-3 text-xs leading-relaxed text-harvest-700">
              <TriangleAlert aria-hidden className="mt-0.5 h-4 w-4 shrink-0" />
              <p>
                <span className="font-semibold">Mode simulasi aktif.</span> Kredensial MQTT/Redis
                belum diatur, jadi angka yang tampil adalah contoh, bukan pembacaan sensor. Isi{' '}
                <span className="rounded bg-paper-50/70 px-1 font-mono">.env.local</span> untuk
                menghubungkan perangkat sungguhan.
              </p>
            </div>
          )}

          <section aria-labelledby="readings-title">
            <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-1">
              <div>
                <p className="plot-tag">Plot 01-04 · Sensor</p>
                <h2 id="readings-title" className="mt-1 text-lg text-ink sm:text-xl">
                  Pembacaan lahan
                </h2>
              </div>
              <p className="text-[11px] text-ink-muted">
                {lastSync ? `Diperbarui ${formatRelative(lastSync, now)}` : 'Menunggu data pertama'}
              </p>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
              <MetricCard
                index="01"
                label="Suhu udara"
                sublabel="DHT11"
                value={formatNumber(latest?.temp)}
                unit="°C"
                icon={Thermometer}
                hint="Rentang kerja optimal 24-34 °C"
                loading={loading}
              />
              <MetricCard
                index="02"
                label="Kelembapan udara"
                sublabel="DHT11"
                value={formatNumber(latest?.hum_air)}
                unit="%"
                icon={Droplets}
                hint="Kelembapan relatif di sekitar unit"
                loading={loading}
              />
              <MetricCard
                index="03"
                label="Kelembapan tanah"
                sublabel="Tanah"
                value={formatNumber(latest?.hum_soil)}
                unit="%"
                icon={Sprout}
                hint="Irigasi otomatis aktif di bawah 34%"
                meter={latest?.hum_soil}
                loading={loading}
              />
              <MetricCard
                index="04"
                label="Level tangki"
                sublabel="Tangki"
                value={formatNumber(latest?.tank_level)}
                unit="%"
                icon={FlaskConical}
                hint="Isi ulang bila level di bawah 15%"
                meter={latest?.tank_level}
                loading={loading}
              />
            </div>
          </section>

          <div className="grid items-start gap-6 lg:grid-cols-2">
            <ControlPanel
              mode={latest?.mode ?? 'AUTO'}
              pump={latest?.pump_status ?? 'OFF'}
              pwm={latest?.pwm_speed ?? 100}
              busyCommand={busyCommand}
              onCommand={sendCommand}
              loading={loading}
              awaiting={pendingControl !== null}
            />
            <ModelViewer3D
              hasModel={hasModel}
              tankLevel={latest?.tank_level ?? 0}
              pumpOn={latest?.pump_status === 'ON'}
              mode={latest?.mode ?? 'AUTO'}
            />
          </div>

          <TelemetryChart history={data?.history ?? []} loading={loading} />
        </div>
      </main>

      <footer className="border-t border-paper-300">
        <div className="page-wrap flex flex-wrap items-center justify-between gap-2 py-4 text-[11px] text-ink-muted">
          <div className="space-y-0.5">
            <p className="font-medium text-ink-soft">SPAISY · Sprayer Automatic System</p>
            <p>Tim Peneliti XI-4, SMAN 1 Kepanjen</p>
          </div>
          <p>
            Sumber data:{' '}
            <span className={simulator ? 'font-medium text-harvest-700' : 'font-medium text-leaf-700'}>
              {simulator ? 'Simulator (contoh)' : 'HiveMQ / cache telemetri'}
            </span>
          </p>
        </div>
      </footer>

      {toast && (
        <div
          role="status"
          className={cn(
            'fixed bottom-[max(1.1rem,env(safe-area-inset-bottom))] left-4 right-4 z-50 flex items-start gap-2.5 rounded-xl border px-4 py-3 text-xs shadow-lg shadow-ink/10 sm:bottom-6 sm:left-auto sm:right-6 sm:max-w-sm',
            toast.type === 'success'
              ? 'border-leaf-300 bg-paper-50 text-ink'
              : 'border-harvest-300 bg-paper-50 text-ink',
          )}
        >
          <span
            aria-hidden
            className={cn(
              'mt-1 h-1.5 w-1.5 shrink-0 rounded-full',
              toast.type === 'success' ? 'bg-leaf-600' : 'bg-harvest-500',
            )}
          />
          <p className="leading-relaxed">{toast.message}</p>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Tutup notifikasi"
            className="-my-1.5 -mr-2 ml-auto grid h-11 w-11 shrink-0 place-items-center rounded-lg text-ink-muted transition-colors hover:bg-paper-200 hover:text-ink"
          >
            <X aria-hidden className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
