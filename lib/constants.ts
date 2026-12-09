/** Shared, client-safe operating constants for SPAISY. */

/** JSN-SR04T tank level below which the pump is locked to prevent dry-run damage. */
export const DRY_RUN_THRESHOLD = 15;

/** Soil moisture below which the ESP32 sprays in AUTO mode. */
export const SOIL_THRESHOLD = 34;

/** How long the UI waits for the ESP32 to confirm a command before rolling back. */
export const ACK_TIMEOUT_MS = 3_000;

/** Samples kept for the live telemetry chart. */
export const HISTORY_LIMIT = 60;

/** Relay is binary: the R385 runs at full flow, never PWM-modulated. */
export const PUMP_FLOW_LABEL = '100% MAX FLOW';

export const LANG_STORAGE_KEY = 'spaisy-lang';
export const THEME_STORAGE_KEY = 'spaisy-theme';

export const TELEMETRY_TOPIC = process.env.NEXT_PUBLIC_MQTT_TELEMETRY_TOPIC ?? 'allio/telemetry';
export const CONTROL_TOPIC = process.env.NEXT_PUBLIC_MQTT_CONTROL_TOPIC ?? 'allio/control';

const brokerCandidates = [
  process.env.NEXT_PUBLIC_MQTT_WSS_URL,
  process.env.NEXT_PUBLIC_MQTT_BROKER_URL,
];

/** Only a WebSocket URL can be dialled from the browser; mqtt:// / mqtts:// fall back to relay mode. */
export const MQTT_WSS_URL = brokerCandidates.find((url) => Boolean(url && /^wss?:\/\//i.test(url)));
export const MQTT_USERNAME = process.env.NEXT_PUBLIC_MQTT_USERNAME;
export const MQTT_PASSWORD = process.env.NEXT_PUBLIC_MQTT_PASSWORD;
