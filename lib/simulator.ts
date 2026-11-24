import type { ControlPayload, DeviceMode, PumpStatus, Telemetry } from '@/lib/types';
import { clamp } from '@/lib/utils';

interface SimState {
  temp: number;
  humAir: number;
  humSoil: number;
  tank: number;
  mode: DeviceMode;
  pump: PumpStatus;
  pwm: number;
  history: Telemetry[];
  lastStep: number;
}

declare global {
  // eslint-disable-next-line no-var
  var __allioSimulator: SimState | undefined;
}

const STEP_MS = 4_000;
const HISTORY_LIMIT = 60;

function seed(): SimState {
  const now = Date.now();
  let temp = 29.4;
  let humAir = 67.5;
  let humSoil = 36.5;
  let tank = 82.5;
  const history: Telemetry[] = [];

  for (let i = 23; i >= 0; i -= 1) {
    const t = now - i * STEP_MS;
    const wave = Math.sin((i / 24) * Math.PI * 2);
    temp = clamp(temp + wave * 0.18 + (Math.random() - 0.5) * 0.2, 26, 34);
    humAir = clamp(humAir - wave * 0.25 + (Math.random() - 0.5) * 0.4, 55, 80);
    humSoil = clamp(humSoil + (Math.random() - 0.5) * 0.35, 28, 48);
    tank = clamp(tank - 0.02, 0, 100);
    history.unshift({
      temp: round(temp),
      hum_air: round(humAir),
      hum_soil: round(humSoil),
      tank_level: round(tank),
      mode: 'AUTO',
      pump_status: humSoil < 34 ? 'ON' : 'OFF',
      pwm_speed: 100,
      timestamp: t,
    });
  }

  return {
    temp,
    humAir,
    humSoil,
    tank,
    mode: 'AUTO',
    pump: 'OFF',
    pwm: 100,
    history,
    lastStep: now,
  };
}

function round(value: number): number {
  return Math.round(value * 10) / 10;
}

function state(): SimState {
  if (!globalThis.__allioSimulator) globalThis.__allioSimulator = seed();
  return globalThis.__allioSimulator;
}

function step(sim: SimState, timestamp: number): Telemetry {
  sim.temp = clamp(sim.temp + (Math.random() - 0.5) * 0.35, 26, 34);
  sim.humAir = clamp(sim.humAir + (Math.random() - 0.5) * 0.6, 55, 80);
  sim.humSoil = clamp(
    sim.humSoil + (sim.pump === 'ON' ? 0.55 : -0.18) + (Math.random() - 0.5) * 0.3,
    20,
    60,
  );
  sim.tank = clamp(sim.tank - (sim.pump === 'ON' ? 0.12 : 0), 0, 100);

  if (sim.mode === 'AUTO') {
    sim.pump = sim.humSoil < 34 && sim.tank > 5 ? 'ON' : 'OFF';
  } else if (sim.tank <= 2) {
    sim.pump = 'OFF';
  }

  const sample: Telemetry = {
    temp: round(sim.temp),
    hum_air: round(sim.humAir),
    hum_soil: round(sim.humSoil),
    tank_level: round(sim.tank),
    mode: sim.mode,
    pump_status: sim.pump,
    pwm_speed: sim.pwm,
    timestamp,
  };

  sim.history = [sample, ...sim.history].slice(0, HISTORY_LIMIT);
  sim.lastStep = timestamp;
  return sample;
}

function advance(): SimState {
  const sim = state();
  const now = Date.now();
  if (now - sim.lastStep >= STEP_MS) step(sim, now);
  return sim;
}

export function getSimulatedTelemetry(): { latest: Telemetry; history: Telemetry[] } {
  const sim = advance();
  const latest = sim.history[0] ?? step(sim, Date.now());
  return { latest, history: [...sim.history] };
}

export function applySimulatedControl(payload: Pick<ControlPayload, 'command' | 'mode' | 'pump' | 'pwm_speed'>): Telemetry {
  const sim = state();
  if (payload.command === 'SET_MODE' && payload.mode) {
    sim.mode = payload.mode;
    if (sim.mode === 'AUTO') sim.pump = sim.humSoil < 34 ? 'ON' : 'OFF';
  }
  if (payload.command === 'SET_PUMP' && payload.pump) {
    sim.pump = sim.mode === 'AUTO' ? sim.pump : payload.pump;
  }
  if (payload.command === 'SET_PWM' && typeof payload.pwm_speed === 'number') {
    sim.pwm = clamp(Math.round(payload.pwm_speed), 50, 100);
  }
  return step(sim, Date.now());
}
