'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { LogOut } from 'lucide-react';
import { useLanguage } from '@/lib/i18n';

interface UserSessionBadgeProps {
  shortId: string;
  expiresAt: number;
}

export default function UserSessionBadge({ shortId }: UserSessionBadgeProps) {
  const router = useRouter();
  const { t } = useLanguage();
  const [loggingOut, setLoggingOut] = useState(false);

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
    <button
      type="button"
      onClick={logout}
      disabled={loggingOut}
      title={`${t('session.label')} #${shortId}`}
      aria-label={loggingOut ? t('session.loggingOut') : t('session.logout')}
      className="grid h-10 w-10 place-items-center rounded-lg border border-line bg-raised text-ink-soft transition-colors hover:border-danger hover:text-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand disabled:opacity-50"
    >
      <LogOut aria-hidden className="h-[18px] w-[18px]" strokeWidth={1.9} />
    </button>
  );
}
