import type { Metadata } from 'next';
import LoginScreen from '@/components/LoginScreen';

export const metadata: Metadata = { title: 'Masuk' };
export const dynamic = 'force-dynamic';

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ reason?: string }>;
}) {
  const params = await searchParams;
  const reason = typeof params.reason === 'string' ? params.reason : undefined;

  const demoMode = !process.env.DASHBOARD_PASSWORD_HASH;
  const demoHint = demoMode && !process.env.DASHBOARD_PASSWORD ? 'allio-demo' : null;

  return (
    <LoginScreen
      expired={reason === 'session_expired'}
      missing={reason === 'missing_session'}
      demoHint={demoHint}
    />
  );
}
