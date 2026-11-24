export function cn(...values: Array<string | false | null | undefined>): string {
  return values.filter(Boolean).join(' ');
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function formatNumber(value: number | null | undefined, digits = 1): string {
  if (value === null || value === undefined || Number.isNaN(value)) return '--';
  return value.toFixed(digits);
}

export function formatClock(timestampMs: number): string {
  if (!timestampMs) return '--:--:--';
  return new Date(timestampMs).toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
}

export function formatRelative(timestampMs: number, now = Date.now()): string {
  if (!timestampMs) return 'no data yet';
  const delta = Math.max(0, Math.round((now - timestampMs) / 1000));
  if (delta < 5) return 'just now';
  if (delta < 60) return `${delta}s ago`;
  const minutes = Math.floor(delta / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

export function shortToken(token: string | undefined | null): string {
  if (!token) return 'unknown';
  const core = token.startsWith('v1.') ? token.split('.')[1] ?? token : token;
  return core.slice(0, 8);
}
