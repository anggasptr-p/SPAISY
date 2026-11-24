# ALLIO-SHIELD 32 — Build Roadmap & Status

Production-ready Next.js dashboard for the ALLIO-SHIELD 32 IoT eco-pesticide system, built from the spec in `README.md`.

**Status: MVP complete and building.** Demo mode works out of the box; production integrations are wired and await real credentials/assets.

---

## 1. What is built

### Foundation
- [x] Next.js 15 App Router + TypeScript strict mode + React 19
- [x] Tailwind CSS 3 "Eco-Clean Tech" light glassmorphism theme — slate-50 canvas, emerald accents, botanical accents (`tailwind.config.js`, `app/globals.css`)
- [x] `lucide-react` icons, `framer-motion` transitions, responsive layout (mobile → XL)
- [x] Shared types/helpers (`lib/types.ts`, `lib/utils.ts`) and edge-safe config flags (`lib/config.ts`)
- [x] `.env.example` template + `npm run hash` bcrypt generator + `npm run icons` PWA icon generator
- [x] `.gitignore`, Next config (service-worker headers, strict mode)

### Security — Strict Single Active Session (SAS)
- [x] `/api/auth/login`: bcrypt hash verification (`bcryptjs`), constant demo fallback, session rotation
- [x] Session token = UUID v4 + expiry + HMAC-SHA256 signature (`lib/session-token.ts`)
- [x] Redis key `allio_active_session` with 24 h TTL; each successful login overwrites it (force kick-out)
- [x] HttpOnly / SameSite=Lax / Secure-in-production cookie, 24 h max age
- [x] `/api/auth/logout`: deletes the Redis key only for the owning token, clears cookie
- [x] `middleware.ts`: intercepts pages + APIs, verifies signature, compares cookie to Redis token
- [x] Kicked devices: `401 Unauthorized` for APIs, `307 → /login?reason=session_expired` for pages
- [x] Edge-safe Redis read via Upstash REST (`lib/redis-edge.ts`) — no Node SDK in middleware (bundle 34.8 kB, no edge warning)
- [x] Login page shows the force-kick-out explanation banner

### Telemetry & control
- [x] `GET /api/telemetry`: latest + last 60 samples, `source`, `stale`, server time, no-store
- [x] `POST /api/control`: validates `SET_MODE` / `SET_PUMP` / `SET_PWM`, PWM range 50–100, session-derived `sender_session`
- [x] MQTT singleton + telemetry bridge (`lib/mqtt.ts`): QoS 1 subscribe `allio/telemetry`, publish `allio/control`
- [x] Redis cache: `allio_telemetry_latest` + capped `allio_telemetry_history` list
- [x] Payload validation/clamping, epoch-seconds → milliseconds normalization (`lib/telemetry.ts`)
- [x] Simulator fallback (`lib/simulator.ts`) with seeded history, AUTO irrigation logic, tank drain, command effects
- [x] In-memory fallback cache when Redis is unavailable
- [x] Demo-mode/latency source labelling in the UI so simulated data is never disguised as live

### Dashboard UI
- [x] Login page: glass card, password reveal, error/expired states, demo hint, PWA-ready
- [x] Header: brand + pulsing live indicator (Live / Simulasi / Data Tertunda / Terputus), session badge, logout
- [x] Row 1: 4 metric cards — Suhu Udara, Kelembapan Udara, Kelembapan Tanah, Level Tangki (with meters)
- [x] Row 2 left: mode AUTO/MANUAL, pump switch (locked in AUTO), PWM slider 50–100 with explicit apply
- [x] Row 2 right: 3D viewer — loads `public/models/allio-shield.glb` when present; animated SVG mechanical diagram fallback
- [x] Row 3: Chart.js line graph, temp vs soil moisture, dual axes, history + live polling every 5 s
- [x] Command toasts, optimistic updates, 401 auto-redirect, offline banner, skeleton values

### PWA
- [x] `public/manifest.json` (standalone, theme colors, any/maskable icons)
- [x] `public/sw.js`: precached login shell, network-first navigation with cache fallback, cache-first static assets, APIs never cached
- [x] Generated `public/icon-192.png` and `public/icon-512.png` (dependency-free PNG encoder)
- [x] Service worker registration in production only (`components/PwaRegister.tsx`)
- [x] Manifest/theme/apple metadata in `app/layout.tsx`

---

## 2. Verification performed

| Check | Result |
| --- | --- |
| `npx tsc --noEmit` | Pass |
| `npm run build` | Pass (4 routes + middleware, no edge warning) |
| Unauthenticated `/` | `307 → /login?reason=missing_session` |
| Unauthenticated `/api/telemetry` | `401` JSON + cookie cleared |
| Wrong password | `401` |
| Demo login → dashboard | `200`, renders dashboard content |
| Telemetry polling | `200`, valid history + simulator source |
| Control: mode / pump | `200`, simulator state updated |
| Control: PWM `120` | `400` validation |
| Manifest / sw / icons | `200` with correct content types |
| Logout then API call | Redis key deleted, `401` |
| **SAS with Redis (local REST mock)** | A logs in → works; B logs in → A API `401`, A page redirects `session_expired`; B works; B logout → key cleared |

Not yet verified (needs real infrastructure/assets):
- HiveMQ publish/subscribe against a real broker
- Upstash cloud (only a protocol-compatible local mock was used)
- Offline PWA behavior in a real browser (assets served, SW registration not browser-tested)

---

## 3. Run locally

```bash
npm install
cp .env.example .env.local     # optional for demo mode, required for real device
npm run dev                    # http://localhost:3000
```

No credentials? The dashboard runs in **demo mode**:
- password: `allio-demo` (or `DASHBOARD_PASSWORD` if set)
- telemetry: built-in simulator
- single-session enforcement: signed cookie only (add Redis for strict SAS)

Production credentials:

```bash
npm run hash -- "your-strong-password"   # → DASHBOARD_PASSWORD_HASH
```

| Variable | Purpose |
| --- | --- |
| `DASHBOARD_PASSWORD_HASH` | bcrypt hash of dashboard password |
| `SESSION_SECRET` | optional dedicated HMAC secret (defaults to password hash) |
| `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` | strict SAS + telemetry cache |
| `NEXT_PUBLIC_MQTT_BROKER_URL` | HiveMQ Cloud secure WebSocket URL (`wss://…:8884/mqtt`) |
| `MQTT_USERNAME` / `MQTT_PASSWORD` | broker credentials (server-only) |

ESP32 contract is unchanged from the spec: publish telemetry to `allio/telemetry`, subscribe to `allio/control`.

---

## 4. Remaining roadmap

### P0 — before real deployment
- [ ] Set production secrets and point env at real Upstash + HiveMQ
- [ ] Flash/verify ESP32 against the documented JSON payloads
- [ ] Deploy the MQTT subscriber on a long-running Node host (the bridge starts lazily on first `/api/telemetry` request; serverless cold starts are not a reliable subscriber)
- [ ] Drop the real mechanical model at `public/models/allio-shield.glb` (viewer auto-detects it)
- [ ] Test install/offline flow on iOS Safari + Android Chrome

### P1 — hardening
- [ ] Login rate limiting / lockout (per IP + global)
- [ ] CSRF/origin check on `/api/control`
- [ ] Persist telemetry history beyond the 120-sample Redis cap / add downsampling
- [ ] Add last-will/online status from the device instead of inferring from sample age
- [ ] Structured logging + alert when tank < 15% or device silent > 60 s

### P2 — product polish
- [ ] Automation schedules and irrigation thresholds configurable from UI
- [ ] Multi-device/greenhouse support (would relax the one-device SAS rule per device)
- [ ] Export telemetry CSV / daily recap
- [ ] Automated tests (auth/middleware unit tests, API integration tests, Playwright install flow)

---

## 5. Key files

```text
middleware.ts                 SAS enforcement (Edge)
lib/session-token.ts          HMAC cookie tokens
lib/session.ts                Redis session store
lib/redis-edge.ts             Upstash REST read for middleware
lib/mqtt.ts                   MQTT singleton + bridge + publisher
lib/simulator.ts              Demo telemetry/control engine
app/api/auth/{login,logout}   Auth APIs
app/api/{telemetry,control}   Data + command APIs
app/page.tsx                  Protected dashboard entry
components/                   Dashboard, cards, controls, chart, 3D/fallback, session badge
public/sw.js + manifest.json  PWA shell
```
