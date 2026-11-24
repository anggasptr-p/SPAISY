export const REDIS_URL = process.env.UPSTASH_REDIS_REST_URL;
export const REDIS_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN;

export const isRedisConfigured = Boolean(REDIS_URL && REDIS_TOKEN);
export const isMqttConfigured = Boolean(process.env.NEXT_PUBLIC_MQTT_BROKER_URL);
export const isDemoMode = !isMqttConfigured;
