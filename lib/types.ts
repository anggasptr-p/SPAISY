export type DeviceMode = 'AUTO' | 'MANUAL';
export type PumpStatus = 'ON' | 'OFF';

/** Normalized telemetry sample (timestamp is epoch milliseconds). */
export interface Telemetry {
  temp: number;
  hum_air: number;
  hum_soil: number;
  tank_level: number;
  mode: DeviceMode;
  pump_status: PumpStatus;
  pwm_speed: number;
  timestamp: number;
}

export interface TelemetryResponse {
  latest: Telemetry;
  history: Telemetry[];
  source: 'mqtt' | 'simulator';
  serverTime: number;
  stale: boolean;
}

export interface ControlPayload {
  command: 'SET_MODE' | 'SET_PUMP' | 'SET_PWM';
  mode?: DeviceMode;
  pump?: PumpStatus;
  pwm_speed?: number;
  sender_session: string;
  sent_at: number;
}

export interface SessionInfo {
  shortId: string;
  expiresAt: number;
}
