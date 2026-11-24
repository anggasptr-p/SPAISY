import type { Metadata, Viewport } from 'next';
import './globals.css';
import PwaRegister from '@/components/PwaRegister';

export const metadata: Metadata = {
  title: {
    default: 'SPAISY — Sprayer Automatic System',
    template: '%s • SPAISY',
  },
  description:
    'SPAISY (Sprayer Automatic System) — sistem otomatisasi penyemprotan pestisida Lahan SIKAP, SMAN 1 Kepanjen. Telemetri langsung, akses perangkat tunggal, dan kontrol pompa via MQTT.',
  applicationName: 'SPAISY',
  manifest: '/manifest.json',
  icons: {
    icon: [
      { url: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: '/icon-192.png',
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'SPAISY',
  },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#022c22',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id">
      <body className="min-h-screen">
        {children}
        <PwaRegister />
      </body>
    </html>
  );
}
