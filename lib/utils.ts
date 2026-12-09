export type AppLang = 'id' | 'en';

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

export function formatClock(timestampMs: number, lang: AppLang = 'id'): string {
  if (!timestampMs) return '--:--:--';
  return new Date(timestampMs).toLocaleTimeString(lang === 'en' ? 'en-GB' : 'id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
}

interface RelativeLabels {
  now: string;
  seconds: (n: number) => string;
  minutes: (n: number) => string;
  hours: (n: number) => string;
  days: (n: number) => string;
  none: string;
}

const RELATIVE: Record<AppLang, RelativeLabels> = {
  id: {
    now: 'baru saja',
    seconds: (n) => `${n} dtk lalu`,
    minutes: (n) => `${n} mnt lalu`,
    hours: (n) => `${n} jam lalu`,
    days: (n) => `${n} hr lalu`,
    none: 'belum ada data',
  },
  en: {
    now: 'just now',
    seconds: (n) => `${n}s ago`,
    minutes: (n) => `${n}m ago`,
    hours: (n) => `${n}h ago`,
    days: (n) => `${n}d ago`,
    none: 'no data yet',
  },
};

export function formatRelative(timestampMs: number, now = Date.now(), lang: AppLang = 'id'): string {
  const labels = RELATIVE[lang];
  if (!timestampMs) return labels.none;
  const delta = Math.max(0, Math.round((now - timestampMs) / 1000));
  if (delta < 5) return labels.now;
  if (delta < 60) return labels.seconds(delta);
  const minutes = Math.floor(delta / 60);
  if (minutes < 60) return labels.minutes(minutes);
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return labels.hours(hours);
  return labels.days(Math.floor(hours / 24));
}

export function shortToken(token: string | undefined | null): string {
  if (!token) return 'unknown';
  const core = token.startsWith('v1.') ? token.split('.')[1] ?? token : token;
  return core.slice(0, 8);
}
