'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Eye, EyeOff, Leaf, Loader2, LockKeyhole, ShieldCheck, TriangleAlert } from 'lucide-react';

interface LoginFormProps {
  expired: boolean;
  missing: boolean;
  demoHint: string | null;
}

export default function LoginForm({ expired, missing, demoHint }: LoginFormProps) {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [reveal, setReveal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading) return;
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const payload = (await response.json()) as { error?: string };

      if (!response.ok) {
        setError(
          payload.error === 'Invalid password'
            ? 'Password salah. Periksa kembali dan coba lagi.'
            : payload.error || 'Gagal masuk. Coba lagi.',
        );
        setLoading(false);
        return;
      }

      router.replace('/');
      router.refresh();
    } catch {
      setError('Tidak dapat menghubungi server. Periksa koneksi Anda.');
      setLoading(false);
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 16, scale: 0.985 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.45, ease: 'easeOut' }}
      className="glass-panel relative w-full max-w-md overflow-hidden p-7 sm:p-9"
    >
      <div className="pointer-events-none absolute -right-16 -top-20 h-48 w-48 rounded-full bg-emerald-400/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-16 h-48 w-48 rounded-full bg-emerald-500/15 blur-3xl" />
      <Leaf
        aria-hidden
        strokeWidth={1}
        className="pointer-events-none absolute -bottom-6 -right-4 h-32 w-32 text-emerald-300/10"
      />

      <div className="relative">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-emerald-300/30 bg-emerald-500/15 text-emerald-300 shadow-lg shadow-emerald-950/30">
            <Leaf className="h-6 w-6" />
          </div>
          <div>
            <p className="text-base font-semibold tracking-tight text-white">SPAISY</p>
            <p className="text-[10px] uppercase tracking-[0.2em] text-emerald-200/70">Sprayer Automatic System</p>
          </div>
        </div>

        <h1 className="mt-7 text-xl font-semibold tracking-tight text-white">Masuk ke dashboard</h1>
        <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
          Otorisasi diperlukan untuk memantau telemetri dan mengendalikan pompa biopestisida Lahan SIKAP.
        </p>

        {(expired || missing) && (
          <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-amber-300/30 bg-amber-400/10 px-3.5 py-3 text-[11px] leading-relaxed text-amber-100">
            <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" />
            <p>
              {expired
                ? 'Sesi Anda berakhir karena perangkat lain masuk menggunakan akun yang sama. Hanya satu perangkat yang dapat mengontrol alat pada satu waktu.'
                : 'Silakan masuk untuk melanjutkan.'}
            </p>
          </div>
        )}

        <form onSubmit={submit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="password" className="hud-label">
              Password Dashboard
            </label>
            <div className="relative mt-2">
              <LockKeyhole className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="password"
                name="password"
                type={reveal ? 'text' : 'password'}
                autoComplete="current-password"
                required
                autoFocus
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="••••••••••••"
                className="input-field pl-10 pr-11"
                aria-invalid={Boolean(error)}
              />
              <button
                type="button"
                onClick={() => setReveal((value) => !value)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-slate-200"
                aria-label={reveal ? 'Sembunyikan password' : 'Tampilkan password'}
              >
                {reveal ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {error && (
            <div className="flex items-start gap-2 rounded-lg border border-rose-400/30 bg-rose-500/10 px-3 py-2.5 text-[11px] text-rose-200">
              <TriangleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <p>{error}</p>
            </div>
          )}

          <button type="submit" disabled={loading || !password} className="btn-primary w-full">
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4" />}
            {loading ? 'Memverifikasi…' : 'Masuk'}
          </button>
        </form>

        {demoHint && (
          <p className="mt-5 rounded-xl border border-emerald-300/25 bg-emerald-500/10 px-3 py-2.5 text-[11px] text-slate-300">
            Mode demo lokal — gunakan password <code className="font-mono text-emerald-300">{demoHint}</code>. Atur{' '}
            <code className="font-mono text-slate-200">DASHBOARD_PASSWORD_HASH</code> untuk produksi.
          </p>
        )}

        <div className="mt-7 flex items-center justify-center gap-1.5 text-[10px] text-slate-400">
          <ShieldCheck className="h-3 w-3" />
          Satu perangkat aktif · Sesi 24 jam · Cookie HttpOnly
        </div>
      </div>
    </motion.div>
  );
}
