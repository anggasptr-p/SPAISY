# 🚀 SYSTEM BLUEPRINT & PROMPT: ALLIO-SHIELD 32 WEB DASHBOARD

> **Instructions for AI Coder Agent:** You are an expert Full-Stack Engineer specializing in Next.js 14+ (App Router), TypeScript, Tailwind CSS, PWA, Upstash Redis, and MQTT. Build a production-ready, ultra-responsive Web Dashboard & Control Center for the **ALLIO-SHIELD 32** IoT Eco-Pesticide project based on the following specifications.

---

## 1. TECH STACK & DEPENDENCIES

* **Framework:** Next.js 14/15 (App Router, TypeScript, Strict Mode)
* **Styling:** Tailwind CSS (Dark Mode / Glassmorphism Aesthetics), `lucide-react` (Icons), `framer-motion` (Smooth Animations)
* **Data Visualization:** `chart.js` & `react-chartjs-2` (Real-time telemetry trend graphs)
* **3D Hardware Viewer:** `@google/model-viewer` or `@react-three/fiber` (Render `.glb` mechanical model)
* **State & Security Store:** `@upstash/redis` (Serverless Redis KV)
* **Hardware Messaging:** `mqtt` (HiveMQ Cloud via Secure WebSockets / TLS `wss://`)
* **PWA Engine:** `next-pwa` or Custom Service Worker (`public/sw.js`) + `public/manifest.json`

---

## 2. PROJECT FILE STRUCTURE (NEXT.JS APP ROUTER)

```text
allio-shield-web/
├── app/
│   ├── api/
│   │   ├── auth/
│   │   │   ├── login/route.ts      # Auth & Overwrite Session Token in Redis
│   │   │   └── logout/route.ts     # Destroy Cookie & Redis Session
│   │   ├── control/route.ts        # Send MQTT Command (Pump ON/OFF, Mode, PWM)
│   │   └── telemetry/route.ts      # Fetch Latest Telemetry (Redis/MQTT Cache)
│   ├── login/
│   │   └── page.tsx                # Glassmorphic Login UI
│   ├── globals.css                 # Tailwind directives + Custom Glass UI
│   ├── layout.tsx                  # Root layout + PWA Registration
│   └── page.tsx                    # Main Telemetry & Control Dashboard
├── components/
│   ├── ControlPanel.tsx            # AUTO/MANUAL toggle, Pump Switch, PWM Slider
│   ├── MetricCard.tsx              # Reusable Telemetry Display Cards
│   ├── ModelViewer3D.tsx           # GLB Mechanical 3D Renderer Component
│   ├── TelemetryChart.tsx          # Real-time Temp & Moisture Line Graph
│   └── UserSessionBadge.tsx        # Session status & Force Kick-out Notice
├── middleware.ts                   # Strict Single Active Session Enforcement
├── public/
│   ├── icon-192.png                # PWA Icon 192x192
│   ├── icon-512.png                # PWA Icon 512x512
│   ├── manifest.json               # Web App Manifest Specification
│   ├── sw.js                       # Service Worker (Offline Cache-First)
│   └── models/
│       └── allio-shield.glb        # 3D Mechanical CAD Model
├── lib/
│   ├── mqtt.ts                     # MQTT HiveMQ Connection Singleton
│   ├── redis.ts                    # Upstash Redis Client Singleton
│   └── utils.ts                    # Helper functions (Formatters, Classnames)
├── .env.local                      # Environment Variables Template
└── tailwind.config.js              # Tailwind custom colors & glass utilities
```

---

## 3. CORE ARCHITECTURE & LOGIC SPECIFICATIONS

### A. Strict Single Active Session (SAS) & Security Guard
* **Principle:** Hanya **1 device** yang boleh mengontrol alat dalam satu waktu.
* **Flow:**
  1. User mengisi password di `/login`.
  2. Next.js API `/api/auth/login` mencocokkan hash `bcryptjs` password.
  3. Jika valid, buat `sessionToken` baru (UUID v4) lalu simpan ke **Upstash Redis** pada key `'allio_active_session'` (TTL 86400s).
  4. Set `session_token` di HTTP-Only Cookie pada response client.
  5. **`middleware.ts` Intercept:** Mengintersepsi setiap request ke `/` dan `/api/*`. Mengambil cookie `session_token` dan membandingkannya dengan token yang ada di Upstash Redis.
  6. **Force Kick-Out:** Jika `cookieToken !== activeRedisToken`, hapus cookie, kirim HTTP status `401 Unauthorized`, dan redirect ke `/login?reason=session_expired`.

### B. Telemetry & Control Data Payload (JSON Schemas)

* **Telemetry Payload (ESP32 $\rightarrow$ MQTT Topic: `allio/telemetry`):**
```json
{
  "temp": 31.4,
  "hum_air": 65.2,
  "hum_soil": 38.0,
  "tank_level": 82.5,
  "mode": "AUTO",
  "pump_status": "OFF",
  "pwm_speed": 100,
  "timestamp": 1730900000
}
```

* **Control Command Payload (Web Dashboard $\rightarrow$ MQTT Topic: `allio/control`):**
```json
{
  "command": "SET_PUMP",      // Options: "SET_MODE", "SET_PUMP", "SET_PWM"
  "mode": "MANUAL",           // Options: "AUTO", "MANUAL"
  "pump": "ON",               // Options: "ON", "OFF"
  "pwm_speed": 75,            // Range: 50 - 100 (% output power for experimental setup)
  "sender_session": "uuid-v4"
}
```

---

## 4. API & MIDDLEWARE IMPLEMENTATION SNIPPETS

### A. Environment Variables (`.env.local`)
```env
DASHBOARD_PASSWORD_HASH="$2a$10$wE..." # Hash of your custom password
UPSTASH_REDIS_REST_URL="https://your-redis-url.upstash.io"
UPSTASH_REDIS_REST_TOKEN="YourUpstashRestToken"
NEXT_PUBLIC_MQTT_BROKER_URL="wss://your-hivemq-broker.hivemq.cloud:8884/mqtt"
MQTT_USERNAME="allio_web"
MQTT_PASSWORD="YourMqttPassword"
```

### B. Upstash Redis & Middleware Enforcer (`middleware.ts`)
```typescript
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { Redis } from '@upstash/redis';

const redis = Redis.fromEnv();

export async function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;

  // Allow static assets, login page, and login API
  if (path.startsWith('/login') || path.startsWith('/api/auth/login') || path.includes('.')) {
    return NextResponse.next();
  }

  const clientToken = request.cookies.get('session_token')?.value;

  if (!clientToken) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  // Fetch active session from Redis KV
  const activeToken = await redis.get<string>('allio_active_session');

  // Single Active Session Verification
  if (!activeToken || clientToken !== activeToken) {
    const response = NextResponse.redirect(new URL('/login?reason=session_expired', request.url));
    response.cookies.delete('session_token');
    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
```

### C. Web App Manifest (`public/manifest.json`)
```json
{
  "name": "ALLIO-SHIELD 32 Control Center",
  "short_name": "ALLIO32",
  "description": "Smart Eco-Pesticide IoT Controller & Telemetry Dashboard",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#090d16",
  "theme_color": "#10b981",
  "icons": [
    {
      "src": "/icon-192.png",
      "sizes": "192x192",
      "type": "image/png"
    },
    {
      "src": "/icon-512.png",
      "sizes": "512x512",
      "type": "image/png"
    }
  ]
}
```

---

## 5. UI/UX DESIGN GUIDELINES FOR AI FRONTEND ENGINE

1. **Theme:** Deep Dark Cyberpunk / Emerald Glassmorphism (`bg-slate-950`, `border-emerald-500/20`, `backdrop-blur-md`).
2. **Dashboard Layout:**
   * **Header:** Logo + Project Name ("ALLIO-SHIELD 32"), Real-time Connection Status Indicator (Green Pulse = Connected, Red = Disconnected), and Logout Button.
   * **Row 1 (Telemetry Cards):** 4 Responsive Cards (Suhu Udara °C, Kelembapan Udara %, Kelembapan Tanah %, Level Tangki Biopestisida %).
   * **Row 2 (Main Control & 3D Viewer):**
     * **Left Box:** Control Panel (Toggle Mode AUTO/MANUAL, Switch Pump ON/OFF, PWM Speed Slider 50%-100% untuk eksperimen debit pipa).
     * **Right Box:** Interactive 3D Model Viewer rendering `allio-shield.glb` (atau fallback Diagram Mekanis jika asset belum dimuat).
   * **Row 3 (Telemetry Trends):** Chart.js Line Graph menampilkan grafik histori Suhu vs Kelembapan Tanah secara real-time.

---

## 📚 DAFTAR PUSTAKA ACUAN

1. **Archibald, J. (2021).** *The Offline Cookbook: Service Worker Caching Strategies*. W3C / Web.dev Documentation.
2. **Hillar, G. O. (2017).** *MQTT Essentials - A Lightweight IoT Protocol*. Birmingham: Packt Publishing.
3. **Lockhart, J. (2022).** *Modern Web Authentication: Sessions, JWTs, and Serverless Edge Security*. Sebastopol: O'Reilly Media.
4. **Upstash Team. (2023).** *Redis for Serverless Architectures and Edge Middleware Documentation*. Upstash Docs.
5. **Vercel Engineering. (2024).** *Next.js Authentication and Middleware Execution Flow*. Vercel Documentation.