import mqtt, { type MqttClient } from 'mqtt';
import { redis } from '@/lib/redis';
import { parseTelemetry } from '@/lib/telemetry';
import type { ControlPayload, Telemetry } from '@/lib/types';

export const TELEMETRY_TOPIC = 'allio/telemetry';
export const CONTROL_TOPIC = 'allio/control';
export const LATEST_KEY = 'allio_telemetry_latest';
export const HISTORY_KEY = 'allio_telemetry_history';
export const HISTORY_LIMIT = 120;

const brokerUrl = process.env.NEXT_PUBLIC_MQTT_BROKER_URL;
const username = process.env.MQTT_USERNAME;
const password = process.env.MQTT_PASSWORD;

export const isMqttConfigured = Boolean(brokerUrl);

interface BridgeState {
  client: MqttClient | null;
  connecting: Promise<MqttClient> | null;
  started: boolean;
  latest: Telemetry | null;
  history: Telemetry[];
  lastError: string | null;
}

declare global {
  // eslint-disable-next-line no-var
  var __allioMqttBridge: BridgeState | undefined;
}

function state(): BridgeState {
  if (!globalThis.__allioMqttBridge) {
    globalThis.__allioMqttBridge = {
      client: null,
      connecting: null,
      started: false,
      latest: null,
      history: [],
      lastError: null,
    };
  }
  return globalThis.__allioMqttBridge;
}

function remember(sample: Telemetry): void {
  const bridge = state();
  bridge.latest = sample;
  bridge.history = [sample, ...bridge.history].slice(0, HISTORY_LIMIT);
}

export function getMemoryTelemetry(): { latest: Telemetry | null; history: Telemetry[] } {
  const bridge = state();
  return { latest: bridge.latest, history: bridge.history };
}

export function getBridgeError(): string | null {
  return state().lastError;
}

async function persist(sample: Telemetry): Promise<void> {
  if (!redis) return;
  try {
    await Promise.all([
      redis.set(LATEST_KEY, sample),
      redis.lpush(HISTORY_KEY, JSON.stringify(sample)),
      redis.ltrim(HISTORY_KEY, 0, HISTORY_LIMIT - 1),
    ]);
  } catch (error) {
    state().lastError = error instanceof Error ? error.message : 'Redis write failed';
  }
}

function connect(): Promise<MqttClient> {
  const bridge = state();
  if (bridge.client?.connected) return Promise.resolve(bridge.client);
  if (bridge.connecting) return bridge.connecting;

  bridge.connecting = new Promise<MqttClient>((resolve, reject) => {
    if (!brokerUrl) {
      reject(new Error('MQTT broker URL is not configured'));
      return;
    }

    const client = mqtt.connect(brokerUrl, {
      username,
      password,
      connectTimeout: 10_000,
      reconnectPeriod: 5_000,
      clean: true,
      clientId: `allio-web-${Math.random().toString(16).slice(2, 10)}`,
    });

    bridge.client = client;

    const onError = (error: Error) => {
      console.error("[MQTT-ERR]", error.message); bridge.lastError = error.message;
    };
    client.on('error', onError);
    client.on('close', () => onError(new Error('MQTT connection closed')));

    client.once('connect', () => {
      console.log("[MQTT-OK] Terhubung bridge.lastError = null; subscribe ke EMQX!"); bridge.lastError = null;
      client.subscribe(TELEMETRY_TOPIC, { qos: 1 }, (error) => {
        if (error) { console.error("[MQTT-ERR]", error.message); bridge.lastError = error.message; }
      });
      resolve(client);
    });

    client.on('message', (topic, payload) => {
      console.log("[MQTT-IN]", topic, payload.toString()); if (topic !== TELEMETRY_TOPIC) return;
      try {
        const sample = parseTelemetry(JSON.parse(payload.toString()));
        if (!sample) return;
        remember(sample);
        void persist(sample);
      } catch {
        // Ignore malformed device frames.
      }
    });

    setTimeout(() => {
      if (!client.connected) reject(new Error('MQTT connection timed out'));
    }, 12_000).unref?.();
  }).finally(() => {
    state().connecting = null;
  });

  return bridge.connecting;
}

/** Idempotent: starts the long-lived telemetry subscriber on first request. */
export function startTelemetryBridge(): void {
  const bridge = state();
  if (!isMqttConfigured || bridge.started) return;
  bridge.started = true;
  connect().catch((error: unknown) => {
    bridge.lastError = error instanceof Error ? error.message : 'MQTT bridge failed';
  });
}

export async function publishControl(payload: ControlPayload): Promise<boolean> {
  if (!isMqttConfigured) return false;
  const client = await connect();
  return new Promise<boolean>((resolve) => {
    client.publish(CONTROL_TOPIC, JSON.stringify(payload), { qos: 1 }, (error) => {
      if (error) state().lastError = error.message;
      resolve(!error);
    });
  });
}
