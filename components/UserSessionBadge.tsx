'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { LogOut, ShieldCheck } from 'lucide-react';

interface UserSessionBadgeProps {
  shortId: string;
  expiresAt: number;
}

function remainingLabel(expiresAtMs: number): string {
  const delta = Math.max(0, expiresAtMs - Date.now());
  const hours = Math.floor(delta / 3_600_000);
  const minutes = Math.floor((delta % 3_600_000) / 60_000);
  if (hours <= 0) return `${minutes}m`;
  return `${hours}h ${minutes}m`;
}

export default function UserSessionBadge({ shortId, expiresAt }: UserSessionBadgeProps) {
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);
  const [remaining, setRemaining] = useState('');

  useEffect(() => {
    const update = () => setRemaining(remainingLabel(expiresAt * 1000));
    update();
    const timer = setInterval(update, 30_000);
    return () => clearInterval(timer);
  }, [expiresAt]);

  async function logout() {
    setLoggingOut(true);
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } finally {
      router.replace('/login');
      router.refresh();
    }
  }

  return (
    <div className="flex items-center gap-1.5">
      <div className="hidden items-center gap-2 rounded-lg border border-paper-300 bg-paper-100 px-2.5 py-1.5 sm:flex">
        <ShieldCheck aria-hidden className="h-4 w-4 text-leaf-700" />
        <div className="leading-tight">
          <p className="font-mono text-[11px] font-semibold text-ink">#{shortId}</p>
          <p className="text-[10px] text-ink-muted">Sesi{remaining ? ` · ${remaining}` : ' aktif'}</p>
        </div>
      </div>
      <button
        type="button"
        onClick={logout}
        disabled={loggingOut}
        className="btn-ghost min-h-11 min-w-11 px-2.5 text-xs sm:px-3"
        aria-label={loggingOut ? 'Sedang keluar dari dashboard' : 'Keluar dari dashboard'}
      >
        <LogOut aria-hidden className="h-4 w-4" />
        <span className="hidden sm:inline">{loggingOut ? 'Keluar…' : 'Keluar'}</span>
      </button>
    </div>
  );
}
