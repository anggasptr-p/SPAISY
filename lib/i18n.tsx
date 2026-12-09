'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useState,
} from 'react';
import { LANG_STORAGE_KEY } from '@/lib/constants';
import type { AppLang } from '@/lib/utils';

export type Lang = AppLang;

type Dictionary = Record<string, string>;

const ID: Dictionary = {
  'app.tagline': 'Sistem Penyemprot Otomatis',
  'app.venue': 'Lahan SIKAP · SMAN 1 Kepanjen',

  'header.connectedWss': 'Terhubung · Live WSS',
  'header.connecting': 'Menyambungkan…',
  'header.offline': 'Terputus · Menyambung ulang',
  'header.relay': 'Relay API server',
  'header.liveShort': 'LIVE',
  'header.offlineShort': 'OFFLINE',
  'header.connectingShort': 'SYNC',
  'header.relayShort': 'RELAY',

  'lang.switch': 'Ganti bahasa',
  'theme.toLight': 'Aktifkan mode terang',
  'theme.toDark': 'Aktifkan mode gelap',
  'session.label': 'Sesi aktif',
  'session.logout': 'Keluar dari dashboard',
  'session.loggingOut': 'Sedang keluar…',

  'common.loading': 'Memuat…',

  'dashboard.title': 'Dasbor Lahan',
  'dashboard.subtitle': 'Kendali penyemprotan biopestisida langsung ke ESP32 lewat MQTT.',
  'dashboard.updated': 'Diperbarui {time}',
  'dashboard.waiting': 'Menunggu frame pertama',
  'dashboard.loading': 'Memuat telemetri dari unit SPAISY.',
  'dashboard.offlineBanner':
    'Koneksi ke broker terputus. Nilai terakhir tetap tampil dan koneksi dicoba ulang otomatis.',
  'dashboard.simulatorBanner':
    'Mode simulasi: belum ada frame perangkat nyata. Angka di bawah adalah contoh.',
  'dashboard.source.mqtt': 'MQTT langsung',
  'dashboard.source.relay': 'Relay server',
  'dashboard.source.simulator': 'Simulator',

  'tank.title': 'Kapasitas Tangki',
  'tank.sensor': 'JSN-SR04T ultrasonik',
  'tank.remaining': 'Sisa cairan',
  'tank.level.full': 'Penuh',
  'tank.level.good': 'Aman',
  'tank.level.low': 'Rendah',
  'tank.level.critical': 'Kritis',
  'tank.status.full': 'Siap disemprotkan',
  'tank.status.good': 'Level aman untuk operasi',
  'tank.status.low': 'Segera isi ulang tangki',
  'tank.status.critical': 'Tangki hampir kosong',
  'tank.dryRun': 'Proteksi Tangki Kosong Aktif',
  'tank.dryRunBody':
    'Biopestisida di bawah 15%. Pompa dikunci untuk mencegah kerusakan dry-run.',
  'tank.lockBadge': 'DRY-RUN LOCK',
  'tank.threshold': 'Batas kunci 15%',
  'tank.lockArmed': 'Interlock siaga. Pompa hanya aktif di atas {value}%.',
  'tank.aria': 'Level tangki {level} persen',

  'soil.title': 'Kelembapan Tanah',
  'soil.sensor': 'Sensor kapasitif',
  'soil.threshold': 'Ambang semprot {value}%',
  'soil.thresholdShort': 'Ambang {value}%',
  'soil.dry': 'Di bawah ambang, penyemprotan diperlukan',
  'soil.ok': 'Di atas ambang, belum perlu semprot',
  'soil.autoNote': 'AUTO menyemprot saat kelembapan tanah turun di bawah {value}%.',

  'climate.title': 'Suhu & Kelembapan Udara',
  'climate.sensor': 'DHT11',
  'climate.temp': 'Suhu',
  'climate.humidity': 'Kelembapan',
  'climate.tempNote': 'Rentang kerja 24–34 °C',
  'climate.humidityNote': 'Kelembapan relatif di sekitar unit',

  'chart.title': 'Telemetri Langsung',
  'chart.subtitle': '{count} sampel terakhir',
  'chart.legend.soil': 'Kelembapan tanah',
  'chart.legend.spray': 'Penyemprotan',
  'chart.legend.threshold': 'Ambang AUTO',
  'chart.empty': 'Belum ada sampel',
  'chart.emptyBody':
    'Grafik terisi setelah unit mengirim minimal dua frame telemetri.',
  'chart.aria': 'Grafik kelembapan tanah dengan penanda waktu penyemprotan',
  'chart.samples': '{count} sampel',

  'control.title': 'Dek Aktuasi',
  'control.subtitle': 'Kontrol pompa',
  'control.mode': 'Mode operasi',
  'control.auto': 'AUTO',
  'control.manual': 'MANUAL',
  'control.autoHint':
    'ESP32 memutuskan kapan pompa menyala berdasarkan ambang kelembapan tanah.',
  'control.manualHint': 'Pompa hanya berubah saat kamu menekan tombol.',
  'control.pump': 'Pompa R385',
  'control.activate': 'Nyalakan Pompa Semprot',
  'control.stop': 'Matikan Pompa Semprot',
  'control.relayBadge': '100% MAX FLOW · RELAY 5V',
  'control.pumpOn': 'Menyala',
  'control.pumpOff': 'Mati',
  'control.syncing': 'Sinkron ke ESP32…',
  'control.waitingAck': 'Menunggu konfirmasi unit…',
  'control.lastSpray': 'Semprot terakhir',
  'control.never': 'Belum ada',
  'control.locked': 'Pompa dikunci: tangki di bawah 15%.',
  'control.autoLocked': 'Pindah ke MANUAL untuk mengendalikan pompa.',
  'control.pendingHint':
    'Status berubah optimistis. Bila ESP32 tidak mengonfirmasi dalam 3 detik, saklar kembali ke posisi semula.',
  'control.transport': 'QoS 1 · retain off',
  'control.busy': 'Mengirim perintah…',
  'control.noConnection': 'Belum terhubung ke unit.',

  'notice.esp32Unreachable': 'ESP32 tidak merespons / ESP32 Unreachable',
  'notice.publishFailed': 'Perintah gagal dikirim ke broker.',
  'notice.close': 'Tutup notifikasi',
  'notice.sessionExpired': 'Sesi berakhir. Silakan masuk kembali.',

  'login.eyebrow': 'Akses terbatas · Pengelola lahan',
  'login.title': 'Masuk ke dashboard',
  'login.subtitle':
    'Otorisasi diperlukan untuk memantau telemetri dan mengendalikan pompa biopestisida Lahan SIKAP.',
  'login.sessionExpired':
    'Sesi berakhir karena perangkat lain masuk dengan akun yang sama. Hanya satu perangkat yang dapat mengontrol alat pada satu waktu.',
  'login.missingSession': 'Silakan masuk untuk melanjutkan.',
  'login.passwordLabel': 'Password dashboard',
  'login.passwordPlaceholder': 'Masukkan password',
  'login.showPassword': 'Tampilkan password',
  'login.hidePassword': 'Sembunyikan password',
  'login.verifying': 'Memverifikasi…',
  'login.submit': 'Masuk',
  'login.invalid':
    'Password salah. Periksa kembali dan coba lagi.',
  'login.failed': 'Gagal masuk. Coba lagi.',
  'login.network': 'Tidak dapat menghubungi server. Periksa koneksi Anda.',
  'login.demoLead': 'Mode demo lokal: gunakan password ',
  'login.demoMiddle': '. Atur ',
  'login.demoTail': ' untuk produksi.',
  'login.footer': 'Satu perangkat aktif · Sesi 24 jam · Cookie HttpOnly',
  'login.formAria': 'Form masuk',
  'login.photoAlt': 'Ladang saat matahari terbenam',
  'login.heroCopy':
    'Purwarupa penyemprotan biopestisida berbasis ESP32 untuk program Sekolah Inovasi Ketahanan Pangan.',
  'login.team': 'Tim Peneliti XI-4 · Karya Tulis Ilmiah 2026',
};

const EN: Dictionary = {
  'app.tagline': 'Sprayer Automatic System',
  'app.venue': 'SIKAP Field · SMAN 1 Kepanjen',

  'header.connectedWss': 'Connected · Live WSS',
  'header.connecting': 'Connecting…',
  'header.offline': 'Offline · Reconnecting',
  'header.relay': 'Server API relay',
  'header.liveShort': 'LIVE',
  'header.offlineShort': 'OFFLINE',
  'header.connectingShort': 'SYNC',
  'header.relayShort': 'RELAY',

  'lang.switch': 'Switch language',
  'theme.toLight': 'Switch to light mode',
  'theme.toDark': 'Switch to dark mode',
  'session.label': 'Active session',
  'session.logout': 'Sign out of dashboard',
  'session.loggingOut': 'Signing out…',

  'common.loading': 'Loading…',

  'dashboard.title': 'Field Dashboard',
  'dashboard.subtitle': 'Biopesticide spraying control, straight to the ESP32 over MQTT.',
  'dashboard.updated': 'Updated {time}',
  'dashboard.waiting': 'Waiting for first frame',
  'dashboard.loading': 'Loading telemetry from the SPAISY unit.',
  'dashboard.offlineBanner':
    'Broker connection lost. Last known values stay on screen while the app reconnects automatically.',
  'dashboard.simulatorBanner':
    'Simulation mode: no real device frames yet. Values below are samples.',
  'dashboard.source.mqtt': 'Direct MQTT',
  'dashboard.source.relay': 'Server relay',
  'dashboard.source.simulator': 'Simulator',

  'tank.title': 'Tank Level',
  'tank.sensor': 'JSN-SR04T ultrasonic',
  'tank.remaining': 'Remaining volume',
  'tank.level.full': 'Full',
  'tank.level.good': 'Healthy',
  'tank.level.low': 'Low',
  'tank.level.critical': 'Critical',
  'tank.status.full': 'Ready to spray',
  'tank.status.good': 'Safe operating level',
  'tank.status.low': 'Refill soon',
  'tank.status.critical': 'Tank nearly empty',
  'tank.dryRun': 'Dry-Run Protection Active',
  'tank.dryRunBody':
    'Biopesticide below 15%. Pump locked to prevent dry-run damage.',
  'tank.lockBadge': 'DRY-RUN LOCK',
  'tank.threshold': 'Lock threshold 15%',
  'tank.lockArmed': 'Interlock armed. Pump enabled only above {value}%.',
  'tank.aria': 'Tank level {level} percent',

  'soil.title': 'Soil Moisture',
  'soil.sensor': 'Capacitive sensor',
  'soil.threshold': 'Spray threshold {value}%',
  'soil.thresholdShort': 'Target {value}%',
  'soil.dry': 'Below threshold, spray needed',
  'soil.ok': 'Above threshold, no spray needed',
  'soil.autoNote': 'AUTO sprays when soil moisture drops below {value}%.',

  'climate.title': 'Air Temp & Humidity',
  'climate.sensor': 'DHT11',
  'climate.temp': 'Temperature',
  'climate.humidity': 'Humidity',
  'climate.tempNote': 'Operating range 24–34 °C',
  'climate.humidityNote': 'Relative humidity around the unit',

  'chart.title': 'Live Telemetry',
  'chart.subtitle': 'Last {count} samples',
  'chart.legend.soil': 'Soil moisture',
  'chart.legend.spray': 'Spray event',
  'chart.legend.threshold': 'AUTO threshold',
  'chart.empty': 'No samples yet',
  'chart.emptyBody': 'The chart fills in after the unit sends at least two telemetry frames.',
  'chart.aria': 'Soil moisture chart with spray event markers',
  'chart.samples': '{count} samples',

  'control.title': 'Actuation Deck',
  'control.subtitle': 'Pump control',
  'control.mode': 'Operating mode',
  'control.auto': 'AUTO',
  'control.manual': 'MANUAL',
  'control.autoHint': 'The ESP32 decides when the pump runs, based on the soil threshold.',
  'control.manualHint': 'The pump only changes when you press the button.',
  'control.pump': 'R385 Pump',
  'control.activate': 'Activate Spray Pump',
  'control.stop': 'Stop Spray Pump',
  'control.relayBadge': '100% MAX FLOW · 5V RELAY',
  'control.pumpOn': 'Running',
  'control.pumpOff': 'Idle',
  'control.syncing': 'Syncing to ESP32…',
  'control.waitingAck': 'Waiting for unit confirmation…',
  'control.lastSpray': 'Last spray',
  'control.never': 'None yet',
  'control.locked': 'Pump locked, tank below 15%.',
  'control.autoLocked': 'Switch to MANUAL to control the pump.',
  'control.pendingHint':
    'State updates optimistically. If the ESP32 does not confirm within 3 seconds, the switch rolls back.',
  'control.transport': 'QoS 1 · retain off',
  'control.busy': 'Sending command…',
  'control.noConnection': 'Not connected to the unit yet.',

  'notice.esp32Unreachable': 'ESP32 tidak merespons / ESP32 Unreachable',
  'notice.publishFailed': 'Command could not be published to the broker.',
  'notice.close': 'Dismiss notification',
  'notice.sessionExpired': 'Session ended. Please sign in again.',

  'login.eyebrow': 'Restricted access · Field operator',
  'login.title': 'Sign in to dashboard',
  'login.subtitle':
    'Authorization is required to monitor telemetry and control the SIKAP Field biopesticide pump.',
  'login.sessionExpired':
    'Session ended because another device signed in with the same account. Only one device can control the unit at a time.',
  'login.missingSession': 'Please sign in to continue.',
  'login.passwordLabel': 'Dashboard password',
  'login.passwordPlaceholder': 'Enter password',
  'login.showPassword': 'Show password',
  'login.hidePassword': 'Hide password',
  'login.verifying': 'Verifying…',
  'login.submit': 'Sign in',
  'login.invalid': 'Wrong password. Check it and try again.',
  'login.failed': 'Sign-in failed. Try again.',
  'login.network': 'Cannot reach the server. Check your connection.',
  'login.demoLead': 'Local demo mode: use the password ',
  'login.demoMiddle': '. Set ',
  'login.demoTail': ' for production.',
  'login.footer': 'One active device · 24-hour session · HttpOnly cookie',
  'login.formAria': 'Sign-in form',
  'login.photoAlt': 'Field at sunset',
  'login.heroCopy':
    'An ESP32-based biopesticide spraying prototype for the School Food Security Innovation program.',
  'login.team': 'XI-4 Research Team · 2026 Scientific Paper',
};

const DICTIONARIES: Record<Lang, Dictionary> = { id: ID, en: EN };

export type TranslationKey = keyof typeof ID;

type Interpolations = Record<string, string | number>;

interface LanguageContextValue {
  lang: Lang;
  setLang: (next: Lang) => void;
  t: (key: string, vars?: Interpolations) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

const useIsomorphicLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

function interpolate(template: string, vars?: Interpolations): string {
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    vars[key] === undefined ? match : String(vars[key]),
  );
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>('id');

  // Read the stored choice before the first paint to avoid a visible flicker.
  useIsomorphicLayoutEffect(() => {
    try {
      const stored = window.localStorage.getItem(LANG_STORAGE_KEY);
      if (stored === 'id' || stored === 'en') setLangState(stored);
    } catch {
      // Storage can be blocked in private browsing; the default language still works.
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, next);
    } catch {
      // Ignore persistence failures.
    }
  }, []);

  const t = useCallback(
    (key: string, vars?: Interpolations) => {
      const template = DICTIONARIES[lang][key] ?? ID[key] ?? key;
      return interpolate(template, vars);
    },
    [lang],
  );

  const value = useMemo(() => ({ lang, setLang, t }), [lang, setLang, t]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage(): LanguageContextValue {
  const context = useContext(LanguageContext);
  if (!context) throw new Error('useLanguage must be used inside <LanguageProvider>');
  return context;
}
