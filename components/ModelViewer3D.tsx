'use client';

import { useEffect, useRef, useState } from 'react';
import { Box, Cpu, Droplets, Wind } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ModelViewer3DProps {
  hasModel: boolean;
  tankLevel: number;
  pumpOn: boolean;
  mode: 'AUTO' | 'MANUAL';
}

function MechanicalDiagram({ tankLevel, pumpOn }: { tankLevel: number; pumpOn: boolean }) {
  const level = Math.max(0, Math.min(100, tankLevel));
  const liquidHeight = (154 * level) / 100;
  const liquidY = 230 - liquidHeight;

  return (
    <svg viewBox="0 0 440 260" className="h-auto w-full" role="img" aria-label="Diagram mekanis SPAISY">
      <defs>
        <linearGradient id="liquid" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#6ee7b7" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#10b981" stopOpacity="0.8" />
        </linearGradient>
        <linearGradient id="metal" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#334155" />
          <stop offset="100%" stopColor="#0f172a" />
        </linearGradient>
        <pattern id="dotgrid" width="20" height="20" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r="1" fill="rgba(52,211,153,0.2)" />
        </pattern>
        <clipPath id="tank-clip">
          <rect x="42" y="76" width="104" height="154" rx="14" />
        </clipPath>
      </defs>

      <rect x="0" y="0" width="440" height="260" fill="url(#dotgrid)" opacity="0.8" />

      {/* Tank */}
      <rect
        x="42"
        y="76"
        width="104"
        height="154"
        rx="14"
        fill="rgba(255,255,255,0.06)"
        stroke="rgba(52,211,153,0.55)"
        strokeWidth="1.5"
      />
      <g clipPath="url(#tank-clip)">
        <rect x="42" y={liquidY} width="104" height={liquidHeight + 4} fill="url(#liquid)" opacity="0.55" />
        <rect x="42" y={liquidY} width="104" height="2" fill="#6ee7b7" opacity="0.85" />
        {[0, 1, 2, 3].map((row) => (
          <line
            key={row}
            x1="42"
            x2="146"
            y1={100 + row * 32}
            y2={100 + row * 32}
            stroke="rgba(110,231,183,0.18)"
            strokeWidth="1"
          />
        ))}
      </g>
      <rect
        x="54"
        y="66"
        width="80"
        height="10"
        rx="5"
        fill="rgba(52,211,153,0.25)"
        stroke="rgba(52,211,153,0.5)"
      />
      <text x="94" y="247" textAnchor="middle" fill="#94a3b8" fontSize="8" letterSpacing="2">
        TANGKI
      </text>
      <text x="94" y="150" textAnchor="middle" fill="#a7f3d0" fontSize="16" fontWeight="600" opacity="0.95">
        {Math.round(level)}%
      </text>

      {/* Pseudostem / frame */}
      <rect x="30" y="236" width="380" height="6" rx="3" fill="rgba(255,255,255,0.14)" stroke="rgba(255,255,255,0.22)" />

      {/* Pipes */}
      <path
        d="M146 214 H172 A 18 18 0 0 0 190 196 H205"
        fill="none"
        stroke="rgba(148,163,184,0.45)"
        strokeWidth="7"
        strokeLinecap="round"
      />
      <path
        d="M205 162 V124 H304"
        fill="none"
        stroke="rgba(148,163,184,0.45)"
        strokeWidth="7"
        strokeLinecap="round"
      />
      <path
        d="M146 214 H172 A 18 18 0 0 0 190 196 H205"
        fill="none"
        stroke="#34d399"
        strokeWidth="2"
        strokeLinecap="round"
        strokeDasharray="5 8"
        className={cn(pumpOn && 'animate-flow-dash')}
        opacity={pumpOn ? 0.95 : 0.35}
      />
      <path
        d="M205 162 V124 H304"
        fill="none"
        stroke="#34d399"
        strokeWidth="2"
        strokeLinecap="round"
        strokeDasharray="5 8"
        className={cn(pumpOn && 'animate-flow-dash')}
        opacity={pumpOn ? 0.95 : 0.35}
      />

      {/* Pump */}
      <circle cx="205" cy="190" r="30" fill="url(#metal)" stroke="rgba(52,211,153,0.55)" strokeWidth="1.5" />
      <circle cx="205" cy="190" r="21" fill="none" stroke="rgba(52,211,153,0.4)" strokeDasharray="3 4" />
      <g className={cn(pumpOn && 'animate-spin-slow')} style={{ transformOrigin: '205px 190px' }}>
        {[0, 60, 120].map((angle) => (
          <line
            key={angle}
            x1="205"
            y1="190"
            x2={205 + 15 * Math.cos((angle * Math.PI) / 180)}
            y2={190 + 15 * Math.sin((angle * Math.PI) / 180)}
            stroke={pumpOn ? '#34d399' : '#94a3b8'}
            strokeWidth="3"
            strokeLinecap="round"
          />
        ))}
      </g>
      <circle cx="205" cy="190" r="4" fill={pumpOn ? '#34d399' : '#94a3b8'} />
      <text x="205" y="240" textAnchor="middle" fill="#94a3b8" fontSize="8" letterSpacing="2">
        POMPA DC
      </text>

      {/* Nozzle + spray */}
      <rect
        x="296"
        y="118"
        width="30"
        height="12"
        rx="3"
        fill="rgba(255,255,255,0.08)"
        stroke="rgba(52,211,153,0.6)"
      />
      <path d="M326 124 L338 124" stroke="rgba(52,211,153,0.6)" strokeWidth="2" />
      {pumpOn && (
        <g opacity="0.9">
          {[
            'M338 124 L358 108',
            'M338 124 L362 124',
            'M338 124 L358 140',
            'M338 124 L352 96',
          ].map((d) => (
            <path key={d} d={d} stroke="#34d399" strokeWidth="1.4" strokeLinecap="round" opacity="0.7" />
          ))}
          {[
            [362, 106],
            [366, 126],
            [360, 143],
          ].map(([cx, cy]) => (
            <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="2" fill="#6ee7b7" opacity="0.85" />
          ))}
        </g>
      )}
      <text x="311" y="150" textAnchor="middle" fill="#94a3b8" fontSize="8" letterSpacing="2">
        NOZEL
      </text>

      {/* ESP32 controller */}
      <g>
        <rect
          x="316"
          y="36"
          width="98"
          height="54"
          rx="8"
          fill="rgba(15,23,42,0.65)"
          stroke="rgba(52,211,153,0.45)"
        />
        <rect
          x="344"
          y="50"
          width="42"
          height="24"
          rx="3"
          fill="rgba(255,255,255,0.08)"
          stroke="rgba(255,255,255,0.28)"
        />
        <text x="365" y="66" textAnchor="middle" fill="#a7f3d0" fontSize="7" letterSpacing="1">
          ESP32
        </text>
        <text x="365" y="84" textAnchor="middle" fill="#94a3b8" fontSize="7" letterSpacing="1.5">
          WROOM-32
        </text>
        <path
          d="M365 36 V100 H304 V118"
          fill="none"
          stroke="rgba(52,211,153,0.45)"
          strokeWidth="1.2"
          strokeDasharray="3 4"
        />
        {[324, 336, 348, 360, 372, 384, 396, 405].map((x) => (
          <line
            key={x}
            x1={x}
            y1={x % 24 === 0 ? 30 : 90}
            x2={x}
            y2={x % 24 === 0 ? 36 : 96}
            stroke="rgba(148,163,184,0.6)"
            strokeWidth="1.4"
          />
        ))}
      </g>
    </svg>
  );
}

export default function ModelViewer3D({ hasModel, tankLevel, pumpOn, mode }: ModelViewer3DProps) {
  const [modelFailed, setModelFailed] = useState(false);
  const viewerRef = useRef<HTMLElement | null>(null);
  const showModel = hasModel && !modelFailed;

  useEffect(() => {
    if (!showModel) return;
    let cancelled = false;
    void import('@google/model-viewer').catch(() => {
      if (!cancelled) setModelFailed(true);
    });
    return () => {
      cancelled = true;
    };
  }, [showModel]);

  useEffect(() => {
    const element = viewerRef.current;
    if (!element) return;
    const onError = () => setModelFailed(true);
    element.addEventListener('error', onError);
    return () => element.removeEventListener('error', onError);
  }, [showModel]);

  return (
    <section className="glass-panel flex h-full flex-col overflow-hidden">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-4">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-300/25 bg-emerald-500/15 text-emerald-300">
            <Box className="h-4 w-4" />
          </span>
          <div>
            <h2 className="text-sm font-semibold text-white">Model Mekanis 3D</h2>
            <p className="text-[11px] text-slate-400">Visualisasi unit SPAISY</p>
          </div>
        </div>
        <span className="chip border-emerald-400/30 bg-emerald-500/15 text-emerald-200">
          {showModel ? 'GLB · CAD' : 'DIAGRAM'}
        </span>
      </header>

      <div className="relative flex flex-1 items-center justify-center p-4">
        <div className="pointer-events-none absolute inset-x-10 bottom-4 h-16 rounded-full bg-emerald-400/15 blur-2xl" />
        {showModel ? (
          <model-viewer
            ref={viewerRef}
            src="/models/allio-shield.glb"
            alt="Model 3D mekanis SPAISY"
            camera-controls
            auto-rotate
            loading="lazy"
            shadow-intensity="1.1"
            exposure="0.95"
            touch-action="pan-y"
            style={{ width: '100%', height: '340px', backgroundColor: 'transparent' }}
          />
        ) : (
          <MechanicalDiagram tankLevel={tankLevel} pumpOn={pumpOn} />
        )}
      </div>

      <footer className="flex flex-wrap items-center gap-2 border-t border-white/10 px-5 py-3">
        <span className="chip border-emerald-400/30 bg-emerald-500/15 text-emerald-200">
          <Cpu className="h-3 w-3" />
          {mode}
        </span>
        <span
          className={cn(
            'chip',
            pumpOn
              ? 'border-emerald-400/30 bg-emerald-500/15 text-emerald-200'
              : 'border-white/15 bg-white/10 text-slate-300',
          )}
        >
          <Droplets className="h-3 w-3" />
          Pompa {pumpOn ? 'ON' : 'OFF'}
        </span>
        <span className="chip">
          <Wind className="h-3 w-3" />
          Nozel kabut
        </span>
        <span className="ml-auto font-mono text-[10px] text-slate-400">TANK {Math.round(tankLevel)}%</span>
      </footer>
    </section>
  );
}
