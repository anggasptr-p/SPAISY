'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ACK_TIMEOUT_MS,
  CONTROL_TOPIC,
  HISTORY_LIMIT,
  MQTT_PASSWORD,
  MQTT_USERNAME,
  MQTT_WSS_URL,
  TELEMETRY_TOPIC,
} from '@/lib/constants';
import { parseTelemetry } from '@/lib/telemetry';
import type { ControlPayload, DeviceMode, PumpStatus, Telemetry, TelemetryResponse } from '@/lib/types';

export type ConnectionPhase = 'connecting' | 'live' | 'offline' | 'relay';
export type Transport = 'wss' | 'relay';

export interface Notice {
  kind: 'success' | 'error';
  key: string;
}

type CommandPatch = { mode?: DeviceMode; pump?: PumpStatus };
type ControlKeys = Partial<Pick<Telemetry, 'mode' | 'pump_status'>>;

interface PendingCommand {
  patch: ControlKeys;
  publishedAt: number;
  timer: ReturnType<typeof setTimeout>;
}

interface UseTelemetryOptions {
  sessionId: string;
  onUnauthorized?: () => void;
}

const POLL_INTERVAL_MS = 4_000;
// Direct WSS must confirm within 3s. The relay fallback can only confirm on its next poll,
// so its watchdog covers one poll cycle instead of throwing a false "unreachable" alert.
const ACK_WINDOW_MS = MQTT_WSS_URL ? ACK_TIMEOUT_MS : POLL_INTERVAL_MS + 1_500;

function isConfirmed(sample: Telemetry, patch: ControlKeys): boolean {
  return (Object.keys(patch) as Array<keyof ControlKeys>).every(
    (key) => sample[key] === patch[key],
  );
}

export function useTelemetry({ sessionId, onUnauthorized }: UseTelemetryOptions) {
  const [telemetry, setTelemetry] = useState<Telemetry | null>(null);
  const [history, setHistory] = useState<Telemetry[]>([]);
  const [phase, setPhase] = useState<ConnectionPhase>(MQTT_WSS_URL ? 'connecting' : 'relay');
  const [source, setSource] = useState<'mqtt' | 'simulator'>('mqtt');
  const [lastSync, setLastSync] = useState(0);
  const [sending, setSending] = useState(false);
  const [pendingPatch, setPendingPatch] = useState<ControlKeys | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);

  const clientRef = useRef<import('mqtt').MqttClient | null>(null);
  const pendingRef = useRef<PendingCommand | null>(null);
  const telemetryRef = useRef<Telemetry | null>(null);
  const historyRef = useRef<Telemetry[]>([]);
  const unauthorizedRef = useRef(onUnauthorized);

  useEffect(() => {
    unauthorizedRef.current = onUnauthorized;
  }, [onUnauthorized]);

  useEffect(() => {
    telemetryRef.current = telemetry;
  }, [telemetry]);

  useEffect(() => {
    historyRef.current = history;
  }, [history]);

  const clearPending = useCallback(() => {
    const pending = pendingRef.current;
    if (pending) clearTimeout(pending.timer);
    pendingRef.current = null;
    setPendingPatch(null);
    setSending(false);
  }, []);

  const handleSample = useCallback((sample: Telemetry) => {
    setTelemetry((previous) =>
      !previous || sample.timestamp >= previous.timestamp ? sample : previous,
    );
    setHistory((previous) => {
      const last = previous[previous.length - 1];
      if (last && sample.timestamp <= last.timestamp) return previous;
      return [...previous, sample].slice(-HISTORY_LIMIT);
    });
    setLastSync(Date.now());

    const pending = pendingRef.current;
    if (pending && isConfirmed(sample, pending.patch)) {
      clearTimeout(pending.timer);
      pendingRef.current = null;
      setPendingPatch(null);
      setSending(false);
    }
  }, []);

  const dismissNotice = useCallback(() => setNotice(null), []);

  // ── Transport: direct browser WSS, or the server relay when no WSS URL is configured ──
  useEffect(() => {
    let cancelled = false;

    if (!MQTT_WSS_URL) {
      let stopped = false;

      const poll = async () => {
        try {
          const response = await fetch('/api/telemetry', { cache: 'no-store' });
          if (response.status === 401) {
            unauthorizedRef.current?.();
            return;
          }
          if (!response.ok) throw new Error('telemetry unavailable');
          const body = (await response.json()) as TelemetryResponse;
          if (stopped) return;
          setSource(body.source);
          setHistory(body.history);
          setPhase('relay');
          handleSample(body.latest);
        } catch {
          if (!stopped) setPhase('offline');
        }
      };

      void poll();
      const timer = setInterval(() => void poll(), POLL_INTERVAL_MS);

      return () => {
        stopped = true;
        clearInterval(timer);
      };
    }

    const wssUrl = MQTT_WSS_URL;
    let retryTimer: ReturnType<typeof setTimeout> | null = null;
    let attempt = 0;
    let active: import('mqtt').MqttClient | null = null;

    const scheduleReconnect = () => {
      if (cancelled || retryTimer) return;
      const delay = Math.min(30_000, 1_000 * 2 ** attempt);
      attempt += 1;
      retryTimer = setTimeout(() => {
        retryTimer = null;
        void connect();
      }, delay);
    };

    const connect = async () => {
      if (cancelled) return;
      setPhase((previous) => (previous === 'live' ? previous : 'connecting'));
      try {
        const mqtt = (await import('mqtt')).default;
        if (cancelled) return;

        if (active) {
          active.removeAllListeners();
          active.end(true);
        }

        const client = mqtt.connect(wssUrl, {
          clientId: `spaisy-web-${Math.random().toString(16).slice(2, 10)}`,
          username: MQTT_USERNAME,
          password: MQTT_PASSWORD,
          clean: true,
          reconnectPeriod: 0,
          connectTimeout: 12_000,
          keepalive: 30,
          protocolVersion: 4,
        });

        active = client;
        clientRef.current = client;

        client.on('connect', () => {
          attempt = 0;
          if (cancelled) return;
          setPhase('live');
          setLastSync(Date.now());
          client.subscribe(TELEMETRY_TOPIC, { qos: 1 });
        });

        client.on('message', (topic, payload) => {
          if (topic !== TELEMETRY_TOPIC) return;
          try {
            const sample = parseTelemetry(JSON.parse(payload.toString()));
            if (sample) handleSample(sample);
          } catch {
            // Ignore malformed device frames.
          }
        });

        client.on('close', () => {
          if (cancelled) return;
          setPhase('offline');
          scheduleReconnect();
        });

        client.on('error', () => {
          // The close event that follows drives the reconnect schedule.
        });
      } catch {
        if (cancelled) return;
        setPhase('offline');
        scheduleReconnect();
      }
    };

    void connect();

    // One snapshot request seeds recent history for the sparkline without polling.
    const seedHistory = async () => {
      try {
        const response = await fetch('/api/telemetry', { cache: 'no-store' });
        if (!response.ok || response.status === 401) return;
        const body = (await response.json()) as TelemetryResponse;
        if (!cancelled && body.history.length > 0) {
          setSource(body.source);
          setHistory((previous) => (previous.length > 0 ? previous : body.history));
        }
      } catch {
        // Chart stays empty until live frames arrive.
      }
    };
    void seedHistory();

    return () => {
      cancelled = true;
      if (retryTimer) clearTimeout(retryTimer);
      const client = active;
      if (client) {
        client.removeAllListeners();
        client.end(true);
      }
      clientRef.current = null;
    };
  }, [handleSample]);

  const publishDirect = useCallback((payload: ControlPayload): Promise<boolean> => {
    const client = clientRef.current;
    if (!client || !client.connected) return Promise.resolve(false);
    return new Promise((resolve) => {
      client.publish(
        CONTROL_TOPIC,
        JSON.stringify(payload),
        { qos: 1, retain: false },
        (error) => resolve(!error),
      );
    });
  }, []);

  const publishViaRelay = useCallback(
    async (payload: ControlPayload): Promise<boolean> => {
      try {
        const response = await fetch('/api/control', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        if (response.status === 401) {
          unauthorizedRef.current?.();
          return false;
        }
        return response.ok;
      } catch {
        return false;
      }
    },
    [],
  );

  const sendCommand = useCallback(
    async (patch: CommandPatch): Promise<boolean> => {
      if (!patch.mode && !patch.pump) return false;
      if (pendingRef.current) return false;

      const optimistic: ControlKeys = {};
      if (patch.mode) optimistic.mode = patch.mode;
      if (patch.pump) optimistic.pump_status = patch.pump;

      const payload: ControlPayload = {
        command: patch.mode ? 'SET_MODE' : 'SET_PUMP',
        ...(patch.mode ? { mode: patch.mode } : { pump: patch.pump }),
        sender_session: sessionId,
        sent_at: Date.now(),
      };

      const timer = setTimeout(() => {
        if (pendingRef.current?.timer !== timer) return;
        pendingRef.current = null;
        setPendingPatch(null);
        setSending(false);
        setNotice({ kind: 'error', key: 'notice.esp32Unreachable' });
      }, ACK_WINDOW_MS);

      pendingRef.current = { patch: optimistic, publishedAt: payload.sent_at, timer };
      setPendingPatch(optimistic);
      setSending(true);

      const published = MQTT_WSS_URL
        ? await publishDirect(payload)
        : await publishViaRelay(payload);

      if (!published) {
        if (pendingRef.current?.timer === timer) {
          clearTimeout(timer);
          pendingRef.current = null;
          setPendingPatch(null);
          setSending(false);
          setNotice({ kind: 'error', key: 'notice.publishFailed' });
        }
        return false;
      }

      return true;
    },
    [publishDirect, publishViaRelay, sessionId],
  );

  const latest = telemetry ? { ...telemetry, ...(pendingPatch ?? {}) } : null;

  return {
    latest,
    history,
    phase,
    source,
    transport: (MQTT_WSS_URL ? 'wss' : 'relay') as Transport,
    lastSync,
    sending,
    pending: pendingPatch !== null,
    notice,
    dismissNotice,
    sendCommand,
  };
}
