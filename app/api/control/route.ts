import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { publishControl } from '@/lib/mqtt';
import { applySimulatedControl } from '@/lib/simulator';
import { normalizeMode, normalizePump } from '@/lib/telemetry';
import { SESSION_COOKIE, verifySessionToken } from '@/lib/session';
import { clamp } from '@/lib/utils';
import type { ControlPayload } from '@/lib/types';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const COMMANDS = ['SET_MODE', 'SET_PUMP', 'SET_PWM'] as const;
type Command = (typeof COMMANDS)[number];

interface ControlBody {
  command?: unknown;
  mode?: unknown;
  pump?: unknown;
  pwm_speed?: unknown;
}

export async function POST(request: NextRequest) {
  const rawToken = request.cookies.get(SESSION_COOKIE)?.value;
  const session = await verifySessionToken(rawToken);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  let body: ControlBody;
  try {
    body = (await request.json()) as ControlBody;
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const command = body.command as Command;
  if (!COMMANDS.includes(command)) {
    return NextResponse.json(
      { error: 'command must be one of SET_MODE, SET_PUMP, SET_PWM' },
      { status: 400 },
    );
  }

  const payload: ControlPayload = {
    command,
    sender_session: session.sessionId,
    sent_at: Date.now(),
  };

  if (command === 'SET_MODE') {
    const mode = normalizeMode(body.mode);
    if (!mode) return NextResponse.json({ error: 'mode must be AUTO or MANUAL' }, { status: 400 });
    payload.mode = mode;
  }

  if (command === 'SET_PUMP') {
    const pump = normalizePump(body.pump);
    if (!pump) return NextResponse.json({ error: 'pump must be ON or OFF' }, { status: 400 });
    payload.pump = pump;
  }

  if (command === 'SET_PWM') {
    const pwm = Number(body.pwm_speed);
    if (!Number.isFinite(pwm) || pwm < 50 || pwm > 100) {
      return NextResponse.json({ error: 'pwm_speed must be between 50 and 100' }, { status: 400 });
    }
    payload.pwm_speed = clamp(Math.round(pwm), 50, 100);
  }

  try {
    const published = await publishControl(payload);
    if (!published) {
      const simulated = applySimulatedControl(payload);
      return NextResponse.json({
        ok: true,
        demo: true,
        published: false,
        payload,
        telemetry: simulated,
      });
    }
    return NextResponse.json({ ok: true, demo: false, published: true, payload });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : 'Failed to publish MQTT command',
      },
      { status: 502 },
    );
  }
}
