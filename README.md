# 🌿 SPAISY (Sprayer Automatic System)
**Sistem Otomatisasi Penyemprotan Biopestisida Berbasis IoT (ESP32) untuk Lahan SIKAP — SMAN 1 Kepanjen**

![Next.js](https://img.shields.io/badge/Next.js-15-black?style=flat-square&logo=next.js)
![ESP32](https://img.shields.io/badge/Hardware-ESP32_DevKit_V1-red?style=flat-square&logo=espressif)
![MQTT](https://img.shields.io/badge/Protocol-MQTT_TLS-purple?style=flat-square)
![Redis](https://img.shields.io/badge/Security-Upstash_Redis_SAS-DC382D?style=flat-square&logo=redis)

---

## 📖 Tentang Proyek
**SPAISY (Sprayer Automatic System)** adalah inovasi purwarupa sistem pertanian presisi berbasis *Internet of Things* (IoT) yang dirancang untuk mendukung efisiensi pengelolaan tanaman pada program **SIKAP (Sekolah Inovasi Ketahanan Pangan)** di **SMAN 1 Kepanjen**.

Sistem ini memadukan pemantauan kondisi mikroklimat dan kelembapan media tanam secara *real-time* dengan kendali aktuator penyemprotan biopestisida dua arah (*bidirectional*) yang dapat diakses dari jarak jauh melalui antarmuka web modern.

---

## ✨ Fitur Utama
* **Dual-Mode Operation (`AUTO` & `MANUAL`):**
  * **Mode Otomatis:** Mengaktifkan pompa penyemprotan secara mandiri berdasarkan ambang batas (*threshold*) kelembapan tanah yang terbaca oleh sensor.
  * **Mode Manual:** Memberikan kendali langsung kepada pengelola lahan untuk menyalakan atau mematikan penyemprotan kapan saja melalui dasbor web.
* **Komunikasi Real-Time Berlatensi Rendah:** Menggunakan protokol **MQTT over TLS** (EMQX Cloud) untuk sinkronisasi telemetri sensor dan instruksi aktuator secara instan.
* **Single Active Session (SAS) Guard:** Dilengkapi lapisan keamanan berbasis **Upstash Redis** untuk mencegah konflik kendali ganda (*race condition*) saat sistem diakses lebih dari satu perangkat secara bersamaan.
* **Antarmuka Buku Lahan:** Dasbor responsif bergaya catatan lahan (kertas hangat, hijau daun, aksen kuning panen) dengan kontras tinggi untuk penggunaan di luar ruangan (*outdoor*). Arah desain dan alasannya ada di [`DESIGN.md`](./DESIGN.md).

---

## 🛠️ Arsitektur & Spesifikasi Perangkat Keras
Purwarupa lapangan ditenagai oleh mikrokontroler **ESP32 DevKit V1 (30-Pin)** dengan konfigurasi pin berikut:

| Komponen / Modul | Fungsi | Pin ESP32 | Keterangan |
| :--- | :--- | :---: | :--- |
| **DHT11** | Sensor Suhu & Kelembapan Udara | `D4` (GPIO 4) | Pembacaan mikroklimat area tanam |
| **Capacitive Soil Moisture (LM393)** | Sensor Kelembapan Tanah | `D34` (GPIO 34) | Input analog (`AO`), catu daya `3V3` |
| **Driver MOSFET IRF520** | Kendali Daya Pompa DC | `D25` (GPIO 25) | Sinyal PWM 1 kHz + Dioda *Flyback* 1N4007 |
| **Pompa Mini DC + Nozzle Kabut** | Aktuator Penyemprotan | Output MOSFET | Distribusi cairan biopestisida merata |

---

## 💻 Stack Teknologi Web
* **Framework:** Next.js 15 (App Router) & TypeScript
* **Styling:** Tailwind CSS (sistem warna paper/leaf/harvest, lihat `DESIGN.md`)
* **Message Broker:** EMQX Cloud Serverless (MQTT / Secure WebSockets)
* **Session & State Lock:** Upstash Redis REST API
* **Deployment:** Vercel Edge Network

---

## 🚀 Instalasi & Pengembangan Lokal

### 1. Kloning Repositori
```bash
git clone https://github.com/anggasptr-p/SPAISY.git
cd SPAISY
```

### 2. Instalasi Dependensi
```bash
npm install
```

### 3. Konfigurasi Environment Variables
Buat file `.env.local` di direktori utama proyek dan sesuaikan dengan kredensial layanan *cloud* Anda:
```env
DASHBOARD_PASSWORD_HASH=your_bcrypt_hash
SESSION_SECRET=your_random_session_secret
UPSTASH_REDIS_REST_URL=your_upstash_redis_url
UPSTASH_REDIS_REST_TOKEN=your_upstash_redis_token

# Server bridge (Node runtime, TLS)
NEXT_PUBLIC_MQTT_BROKER_URL=mqtts://your-broker-host:8883
MQTT_USERNAME=your_mqtt_username
MQTT_PASSWORD=your_mqtt_password

# Browser actuator channel (WebSocket listener). Without it the app falls back to the API relay.
NEXT_PUBLIC_MQTT_WSS_URL=wss://your-broker-host:8084/mqtt
NEXT_PUBLIC_MQTT_USERNAME=your_mqtt_username
NEXT_PUBLIC_MQTT_PASSWORD=your_mqtt_password
```

Topik default mengikuti firmware ESP32: `allio/telemetry` (retained, dibaca dashboard) dan
`allio/control` (QoS 1, `retain: false`).

### 4. Jalankan Server Pengembangan
```bash
npm run dev
```
Buka `http://localhost:3000` melalui peramban untuk mengakses dasbor kendali.

---

## 👥 Tim Peneliti (Kelas XI-4 — SMAN 1 Kepanjen)
* Achmad Fatahillah
* Ahmad Fauzi Akbar
* Apremella Fitrine
* Ardhany Satria D.
* Ardhiansyah Emir A.
* Athaya Arnawama F.

---

*Dikembangkan sebagai bagian dari Karya Tulis Ilmiah — Program SIKAP SMAN 1 Kepanjen (2026).*