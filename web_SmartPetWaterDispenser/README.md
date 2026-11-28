# 🐾 Portal Praktikum IoT: Smart Pet Water Dispenser (CX IoT)

Web dashboard pemantauan telemetri real-time dan kontrol aktuator untuk proyek praktikum IoT **Smart Pet Water Dispenser**, dirancang dengan antarmuka **LMS Akademik / Portal Laboratorium** (terang, bersih, profesional, dan bebas dari tampilan artifisial / AI cliché).

Dibangun menggunakan **Next.js (App Router)**, **React**, **Tailwind CSS**, **Recharts**, **MQTT.js (HiveMQ WebSocket)**, dan **Supabase PostgreSQL**.

---

## 🎨 Karakteristik Desain (LMS Portal Theme)
- **Tema Terang (Light Mode)**: Latar belakang bersih (`Slate-50`), kartu informasi putih murni (`White`), border halus (`Slate-200`), dan tipografi profesional dengan kontras tinggi.
- **Identitas Akademik**:
  - Logo **"CX"** pada lencana biru royal di pojok kiri atas.
  - Header navigasi bergaya portal kampus/LMS (breadcrumbs modul praktikum, badge semester 5, status koneksi tenang tanpa glow neon berlebihan).
  - Saklar kontrol iOS/Tailwind UI modern yang elegan dan responsif.
  - Tabel riwayat akademik yang rapi untuk memantau data konsumsi air dari Supabase.

---

## ⚡ Arsitektur Jalur Data

### 1. Jalur Real-Time (MQTT HiveMQ)
- **Broker Public**: `wss://broker.hivemq.com:8884/mqtt` (Secure WebSocket)
- **Topik Subscribe (Telemetri)**: `purrflow/petwater/telemetry`
  - Format payload JSON dari ESP32:
    ```json
    {
      "volume_jerigen": 82,
      "volume_ml": 1640,
      "status_mangkuk": "PENUH",
      "pompa1": "OFF",
      "pompa2": "ON"
    }
    ```
- **Topik Publish (Kontrol Aktuator)**:
  - Pompa 1 Refill: `purrflow/petwater/control/pump1`
  - Pompa 2 Air Mancur: `purrflow/petwater/control/pump2`
  - Buzzer Alarm: `purrflow/petwater/control/buzzer`
  - Mengirim payload teks `"ON"` atau `"OFF"` saat saklar Pompa Air Mancur diubah di dashboard.

### 2. Jalur Riwayat & Analisis (Supabase PostgreSQL)
- **Tabel**: `water_logs`
- **Kolom**: `id`, `waktu` (timestamp), `konsumsi_ml` (integer).
- **Fitur**:
  - Visualisasi grafik batang harian 7 hari terakhir (**Recharts**) dengan palet biru akademik yang bersih.
  - Tabel log data waktu dan jumlah konsumsi minum hewan dengan fitur **Real-Time Subscription** (CDC) dan tombol simulasi.
  - Mode Demo otomatis saat Supabase belum dikonfigurasi.

---

## 🚀 Cara Menjalankan Proyek

```bash
cd "d:\KULIAH\semester 5\prakIoT\web_SmartPetWaterDispenser"
npm run dev
```
Buka browser di [http://localhost:3000](http://localhost:3000).

### Skrip Pengujian Tambahan
- **Simulator Hardware ESP32 (Node.js)**:
  Jalankan di terminal terpisah untuk menguji komunikasi dua arah MQTT:
  ```bash
  node scripts/simulate_esp32.js
  ```
- **Database Lokal**:
  Menggunakan **SQLite lokal (`better-sqlite3`)** yang tersimpan di `data/purrflow.db`, otomatis terisi tabel dan data dummy saat aplikasi pertama kali dijalankan tanpa setup manual.
- **Firmware Mikrokontroler**:
  Tersedia di file `firmware_esp32_example.ino` untuk di-flash ke modul ESP32.
