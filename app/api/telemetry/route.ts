import { NextResponse } from 'next/server';
import { redis } from '@/lib/redis';
import { HISTORY_KEY, LATEST_KEY, getMemoryTelemetry, startTelemetryBridge } from '@/lib/mqtt';
import { getSimulatedTelemetry } from '@/lib/simulator';
import { isFresh, parseTelemetry } from '@/lib/telemetry';
import type { Telemetry, TelemetryResponse } from '@/lib/types';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function parseHistory(rows: unknown): Telemetry[] {
  if (!Array.isArray(rows)) return [];
  const samples: Telemetry[] = [];
  for (const row of rows) {
    try {
      const raw = typeof row === 'string' ? JSON.parse(row) : row;
      const sample = parseTelemetry(raw);
      if (sample) samples.push(sample);
    } catch {
      // Skip malformed cache entries.
    }
  }
  return samples.sort((a, b) => a.timestamp - b.timestamp);
}

function respond(latest: Telemetry, history: Telemetry[], source: 'mqtt' | 'simulator') {
  const body: TelemetryResponse = {
    latest,
    history: history.slice(-60),
    source,
    serverTime: Date.now(),
    stale: !isFresh(latest.timestamp),
  };
  return NextResponse.json(body, { headers: { 'Cache-Control': 'no-store' } });
}

export async function GET() {
  // Starts the long-lived HiveMQ subscriber on first poll (long-running Node host).
  startTelemetryBridge();

  if (redis) {
    try {
      const [rawLatest, rawHistory] = await Promise.all([
        redis.get(LATEST_KEY),
        redis.lrange(HISTORY_KEY, 0, 59),
      ]);
      const latest = parseTelemetry(rawLatest);
      if (latest) {
        let history = parseHistory(rawHistory);
        if (history.length === 0) history = [latest];
        return respond(latest, history, 'mqtt');
      }
    } catch {
      // Fall through to in-memory cache / simulator.
    }
  }

  const memory = getMemoryTelemetry();
  if (memory.latest) {
    return respond(memory.latest, [...memory.history].reverse(), 'mqtt');
  }

  const simulated = getSimulatedTelemetry();
  return respond(simulated.latest, [...simulated.history].reverse(), 'simulator');
}
