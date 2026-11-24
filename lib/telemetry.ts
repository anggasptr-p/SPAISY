import type { DeviceMode, PumpStatus, Telemetry } from './types';
import { clamp } from './utils';

const MODES: DeviceMode[] = ['AUTO', 'MANUAL'];
const PUMP_STATES: PumpStatus[] = ['ON', 'OFF'];

function toFiniteNumber(value: unknown): number | null {
  const parsed = typeof value === 'string' ? Number(value) : value;
  return typeof parsed === 'number' && Number.isFinite(parsed) ? parsed : null;
}

function normalizeTimestamp(value: unknown): number {
  const parsed = toFiniteNumber(value);
  if (parsed === null) return Date.now();
  // Device payloads use epoch seconds; normalize everything to milliseconds.
  return parsed < 1e12 ? Math.round(parsed * 1000) : Math.round(parsed);
}

export function normalizeMode(value: unknown): DeviceMode | null {
  return MODES.includes(value as DeviceMode) ? (value as DeviceMode) : null;
}

export function normalizePump(value: unknown): PumpStatus | null {
  return PUMP_STATES.includes(value as PumpStatus) ? (value as PumpStatus) : null;
}

/** Validates + clamps an incoming ESP32 telemetry payload. */
export function parseTelemetry(input: unknown): Telemetry | null {
  if (!input || typeof input !== 'object') return null;
  const raw = input as Record<string, unknown>;

  const temp = toFiniteNumber(raw.temp);
  const humAir = toFiniteNumber(raw.hum_air);
  const humSoil = toFiniteNumber(raw.hum_soil);
  const tankLevel = toFiniteNumber(raw.tank_level);
  const pwm = toFiniteNumber(raw.pwm_speed);

  if (temp === null || humAir === null || humSoil === null || tankLevel === null) return null;

  return {
    temp: clamp(temp, -40, 85),
    hum_air: clamp(humAir, 0, 100),
    hum_soil: clamp(humSoil, 0, 100),
    tank_level: clamp(tankLevel, 0, 100),
    mode: normalizeMode(raw.mode) ?? 'AUTO',
    pump_status: normalizePump(raw.pump_status) ?? 'OFF',
    pwm_speed: clamp(pwm ?? 100, 50, 100),
    timestamp: normalizeTimestamp(raw.timestamp),
  };
}

export function isFresh(timestampMs: number, maxAgeMs = 60_000, now = Date.now()): boolean {
  return Number.isFinite(timestampMs) && now - timestampMs <= maxAgeMs;
}
