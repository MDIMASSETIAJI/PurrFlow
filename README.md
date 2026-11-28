# 🐾 PurrFlow — Smart Pet Water Dispenser IoT System

[![IoT Platform](https://img.shields.io/badge/Platform-ESP32%20NodeMCU-38bdf8.svg)](https://espressif.com)
[![Protocol](https://img.shields.io/badge/Protocol-MQTT%20HiveMQ-f97316.svg)](https://www.hivemq.com)
[![Web Framework](https://img.shields.io/badge/Web-Next.js%2014%20(App%20Router)-black.svg)](https://nextjs.org)
[![Database](https://img.shields.io/badge/Database-SQLite%20(Local%20Embedded)-0284c7.svg)](https://www.sqlite.org)
[![License](https://img.shields.io/badge/Course-Praktikum%20IoT%20Semester%205-10b981.svg)]()

> Sistem cerdas pemantau dan dispenser air minum hewan peliharaan (kucing/anjing) otomatis berbasis IoT dengan arsitektur dua wadah, dual pompa celup, alarm fisik level kritis, komunikasi real-time MQTT, serta dashboard monitoring berbasis Next.js dan database SQLite lokal.

---

## 📌 Ringkasan Fitur Utama

1. **Pemantauan Level Air Ganda (*Dual Monitoring*)**:
   - **Tangki Cadangan Utama (9,26 L)**: Diukur secara presisi tanpa kontak langsung menggunakan **Sensor Ultrasonik HY-SRF05**.
   - **Mangkuk Minum Terbuka (300 ml)**: Diukur menggunakan **Sensor Resistif Water Level Merah** (ADC 12-bit).
2. **Sistem Aktuator Dual Pompa**:
   - **Pompa 1 (GPIO 27 - Auto Refill)**: Otomatis mengisi mangkuk saat air $\le 30\%$ dan berhenti saat $\ge 85\%$. Memiliki proteksi *anti-dry-run* (tidak menyala bila tangki cadangan $\le 5\%$) dan switch *manual override* via web.
   - **Pompa 2 (GPIO 26 - Air Mancur Sirkulasi)**: Otomatis menyala sejak ESP32 dinyalakan (**Default: ALWAYS ON**) untuk menarik nafsu minum hewan, dengan kendali saklar manual via dashboard.
3. **Sistem Alarm Audio-Visual Lapangan**:
   - Volume Tangki $\le 20\%$: **LED Merah MENYALA**, LED Hijau MATI, **Buzzer Alarm BUNYI**.
   - Volume Tangki $> 20\%$: **LED Hijau MENYALA**, LED Merah MATI, **Buzzer Alarm MATI**.
4. **Komunikasi Real-Time MQTT (HiveMQ Public Broker)**:
   - Port 1883 (TCP untuk ESP32) & Port 8884 (WSS Secure WebSocket untuk Web Dashboard).
   - Topik terstandarisasi dengan prefix `purrflow/petwater/...`.
5. **Dashboard Web Mandiri (Next.js & SQLite)**:
   - Beroperasi mandiri tanpa dependensi API cloud pihak ketiga.
   - Visualisasi grafik tren konsumsi harian (Recharts), kontrol saklar pompa, dan ekspor riwayat konsumsi ke CSV.

---

## 📐 Diagram Alir Logika Sistem (Flowchart)

Diagram alir lengkap logika kerja mikrokontroler ESP32:

![Flowchart ESP32 PurrFlow](Flowchart_ESP32_PurrFlow.png)

*(Tersedia juga format vektor [Flowchart_ESP32_PurrFlow.svg](Flowchart_ESP32_PurrFlow.svg), file viewer interaktif [Flowchart_ESP32.html](Flowchart_ESP32.html), dan file diagram mentah [Flowchart_ESP32.drawio](Flowchart_ESP32.drawio)).*

---

## 🔌 Pemetaan Pinout ESP32 (Hardware Wiring)

| No | Komponen | Pin Modul | Pin ESP32 | Keterangan |
|---|---|---|---|---|
| 1 | **Relay Pompa 1 (Refill)** | IN / IN1 | **GPIO 27** | Active-LOW (LOW = ON, HIGH = OFF) |
| 2 | **Relay Pompa 2 (Air Mancur)** | IN / IN2 | **GPIO 26** | Active-LOW (Default ON saat boot) |
| 3 | **Sensor Ultrasonik HY-SRF05** | Trig | **GPIO 21** | Pulsa pemicu ultrasonik 10 µs |
| 4 | **Sensor Ultrasonik HY-SRF05** | Echo | **GPIO 18** | Pembacaan pantulan gelombang suara |
| 5 | **Sensor Water Level Merah** | Signal (S) | **GPIO 34** | Sinyal analog resistif (ADC1_CH6) |
| 6 | **LED Indikator Hijau** | Anoda (+) | **GPIO 22** | Status tangki normal (> 20%) |
| 7 | **LED Indikator Merah** | Anoda (+) | **GPIO 23** | Status tangki kritis ($\le 20\%$) |
| 8 | **Active Buzzer** | I/O (+) | **GPIO 25** | Alarm bunyi peringatan |
| 9 | **Common Ground** | GND | **GND** | Seluruh ground terhubung satu titik |

---

## 📡 Skema Topik MQTT

- **Telemetri (ESP32 $\rightarrow$ Web)**:
  - Topik: `purrflow/petwater/telemetry`
  - Format Payload:
    ```json
    {
      "volume_jerigen": 85,
      "volume_ml": 7872,
      "mangkuk_ml": 270,
      "persen_mangkuk": 90,
      "status_mangkuk": "PENUH",
      "pompa1": "OFF",
      "pompa2": "ON"
    }
    ```
- **Kontrol Aktuator (Web $\rightarrow$ ESP32)**:
  - Pompa 1 Refill: `purrflow/petwater/control/pump1` (Payload: `"ON"` / `"OFF"`)
  - Pompa 2 Air Mancur: `purrflow/petwater/control/pump2` (Payload: `"ON"` / `"OFF"`)
  - Uji Coba Buzzer: `purrflow/petwater/control/buzzer` (Payload: `"BEEP"`)

---

## 📂 Struktur Repositori

```
PurrFlow/
├── web_SmartPetWaterDispenser/     # Aplikasi Next.js Web Dashboard
│   ├── src/                        # Source code frontend & API routes
│   │   ├── app/                    # Next.js App Router & API Telemetry/Logs
│   │   ├── components/             # Komponen UI Dashboard & LMS View
│   │   ├── hooks/                  # Custom hook MQTT (useMqtt.ts)
│   │   └── lib/                    # Helper database SQLite (db.ts)
│   ├── firmware_esp32_example.ino  # Source code C++ mikrokontroler ESP32
│   ├── wokwi_simulation/           # Proyek simulasi sirkuit virtual Wokwi
│   ├── scripts/                    # Mock simulator Node.js (simulate_esp32.js)
│   └── public/                     # Aset statis dan salinan diagram flowchart
├── Flowchart_ESP32_PurrFlow.png    # Gambar High-Res Flowchart ESP32
├── Flowchart_ESP32_PurrFlow.svg    # Format Vektor Scalable Flowchart
├── Flowchart_ESP32.html            # Web viewer interaktif untuk download/cetak PDF
├── Flowchart_ESP32.drawio          # File skema diagram draw.io
├── DOKUMENTASI_PENGEMBANGAN_PROYEK.md # Laporan lengkap proses rekayasa proyek
└── README.md                       # Dokumentasi utama repositori
```

---

## 🚀 Panduan Menjalankan Sistem

### 1. Menjalankan Web Dashboard
Pastikan telah menginstal [Node.js](https://nodejs.org) (v18+).

```bash
# Masuk ke direktori web dashboard
cd web_SmartPetWaterDispenser

# Pasang dependensi
npm install

# Jalankan server pengembangan
npm run dev
```
Buka browser di `http://localhost:3000`.

### 2. Mengunggah Firmware ke ESP32 Fisik
1. Buka [Arduino IDE](https://www.arduino.cc/en/software).
2. Buka berkas `web_SmartPetWaterDispenser/firmware_esp32_example.ino`.
3. Pasang library yang diperlukan:
   - `PubSubClient` oleh Nick O'Leary
   - `ArduinoJson` oleh Benoît Blanchon
4. Sesuaikan konstanta `WIFI_SSID` dan `WIFI_PASS` dengan hotspot WiFi Anda.
5. Pilih board **ESP32 Dev Module** dan upload ke mikrokontroler.

### 3. Simulasi Wokwi Virtual
Jika belum memiliki perangkat fisik, Anda dapat menguji seluruh sistem di simulator [Wokwi](https://wokwi.com):
- Muat berkas `web_SmartPetWaterDispenser/wokwi_simulation/diagram.json` dan `sketch.ino`.
- Sistem virtual akan otomatis terhubung ke broker MQTT publik HiveMQ.

---

## 👤 Pengembang
- **Nama**: Muhammad Dimas Setiaji
- **Mata Kuliah**: Praktikum IoT Semester 5
- **Repositori**: [https://github.com/MDIMASSETIAJI/PurrFlow](https://github.com/MDIMASSETIAJI/PurrFlow)
