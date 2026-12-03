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
    <svg
      viewBox="0 0 440 260"
      className="h-auto w-full"
      role="img"
      aria-label={`Diagram mekanis SPAISY, level tangki ${Math.round(level)} persen, pompa ${pumpOn ? 'menyala' : 'mati'}`}
    >
      <defs>
        <linearGradient id="liquid" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#6ee7b7" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#10b981" stopOpacity="0.75" />
        </linearGradient>
        <linearGradient id="metal" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#334155" />
          <stop offset="100%" stopColor="#0f172a" />
        </linearGradient>
        <clipPath id="tank-clip">
          <rect x="42" y="76" width="104" height="154" rx="14" />
        </clipPath>
      </defs>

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

      {/* Frame */}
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

      {/* Nozzle and spray */}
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
          {['M338 124 L358 108', 'M338 124 L362 124', 'M338 124 L358 140', 'M338 124 L352 96'].map((d) => (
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
    <section className="card overflow-hidden" aria-labelledby="model-title">
      <header className="card-head">
        <div className="flex items-center gap-2.5">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-leaf-50 text-leaf-700">
            <Box aria-hidden className="h-4 w-4" strokeWidth={1.9} />
          </span>
          <div>
            <h2 id="model-title" className="text-sm font-semibold text-ink">
              Rangkaian unit
            </h2>
            <p className="text-[11px] text-ink-muted">Tangki, pompa, nozel, dan kontroler ESP32</p>
          </div>
        </div>
        <span className="plot-tag">{showModel ? 'Model GLB' : 'Diagram'}</span>
      </header>

      <div className="p-3 sm:p-4">
        {showModel ? (
          <model-viewer
            ref={viewerRef}
            src="/models/allio-shield.glb"
            alt="Model 3D rangkaian mekanis SPAISY"
            camera-controls
            auto-rotate
            loading="lazy"
            shadow-intensity="1.1"
            exposure="0.95"
            touch-action="pan-y"
            style={{ width: '100%', height: 'clamp(240px, 44vh, 320px)', backgroundColor: 'transparent' }}
          />
        ) : (
          <div className="rounded-xl border border-leaf-900/30 bg-leaf-900 p-1.5 sm:p-2">
            <MechanicalDiagram tankLevel={tankLevel} pumpOn={pumpOn} />
          </div>
        )}
      </div>

      <footer className="flex flex-wrap items-center gap-2 border-t border-paper-300 px-4 py-3 sm:px-5">
        <span className="chip">
          <Cpu aria-hidden className="h-3 w-3" />
          {mode}
        </span>
        <span className={cn('chip', pumpOn && 'border-leaf-300 bg-leaf-50 text-leaf-700')}>
          <Droplets aria-hidden className="h-3 w-3" />
          Pompa {pumpOn ? 'menyala' : 'mati'}
        </span>
        <span className="chip">
          <Wind aria-hidden className="h-3 w-3" />
          Nozel kabut
        </span>
        <span className="ml-auto font-mono text-[10px] tabular-nums text-ink-muted">
          Tangki {Math.round(tankLevel)}%
        </span>
      </footer>
    </section>
  );
}
