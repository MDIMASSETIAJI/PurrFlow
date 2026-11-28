# 📘 Panduan Wiring Hardware & Dokumentasi Proyek IoT
## Smart Pet Water Dispenser — Praktikum IoT Semester 5

Dokumen ini berisi panduan teknis pengkabelan (*wiring schematic*), diagram alir logika program, spesifikasi pinout ESP32, dan instruksi pengujian untuk keperluan laporan praktikum dan presentasi tugas besar.

---

## 1. Daftar Komponen (Bill of Materials)

| No | Komponen | Spesifikasi / Model | Fungsi |
|---|---|---|---|
| 1 | **Mikrokontroler** | ESP32 NodeMCU V1 (30 Pin / 38 Pin) | Otak pemrosesan, koneksi WiFi & klien MQTT |
| 2 | **Sensor Air Cadangan (Wadah Persegi 9,26 L)** | Sensor Ultrasonik SRF05 (HY-SRF05) | Mengukur volume sisa air wadah cadangan (kapasitas 9.262 ml / 9,26 Liter) melalui pantulan gelombang suara berakurasi tinggi |
| 3 | **Sensor Air Mangkuk Minum** | Sensor Water Level Warna Merah (Red Resistive PCB Sensor) | Mendeteksi level ketinggian air di mangkuk minum melalui garis lempeng konduktif |
| 4 | **Pompa Air (Dispenser Auto-Refill)** | Pompa Celup Mini Submersible 5V DC | Mengalirkan air dari jerigen ke mangkuk (otomatis saat air rendah / manual via web) |
| 5 | **Modul Relay** | Relay Module 5V (Optocoupler) | Saklar elektrik pengendali daya Pompa Refill |
| 6 | **Catu Daya (Power Supply)** | Adaptor 5V 2A - 3A DC | Sumber daya listrik untuk pompa dan mikrokontroler |

---

## 2. Pemetaan Pin ESP32 (Wiring Pinout)

### A. Modul Relay (Aktuator Pompa Refill)
| Pin Modul Relay | Pin ESP32 | Keterangan |
|---|---|---|
| **VCC** | 5V (VIN ESP32 / Eksternal) | Catu daya 5V |
| **GND** | GND (Common Ground) | Ground bersama |
| **IN (IN2)** | **GPIO 27** | Kontrol Pompa Refill Mangkuk (Auto & Manual) |

> ⚠️ **Catatan Penting**: Terminal output relay (COM dan NO) dihubungkan seri dengan kutub positif (+) pompa dan adaptor eksternal 5V. Hubungkan seluruh GND (ESP32 dan Adaptor) ke satu ground (*Common Ground*).
> 
> 💡 **Logika Relay (Active-LOW)**: Modul relay optocoupler 5V aktif (saklar menutup & pompa mengalir) saat pin diberi sinyal **LOW (0V)**, dan mati saat diberi sinyal **HIGH (3.3V)**. Nilai di firmware diatur `#define RELAY_ON LOW` dan `#define RELAY_OFF HIGH`. Pastikan kabel pompa terpasang pada terminal **COM** dan **NO (Normally Open)** modul relay.

### B. Sensor Ultrasonik SRF05 / HY-SRF05 (Wadah Air Cadangan Persegi 9,26 L)
| Pin SRF05 | Pin ESP32 | Keterangan |
|---|---|---|
| **VCC** | 5V (VIN ESP32) | Catu daya sensor 5V |
| **GND** | GND | Ground bersama |
| **Trig** | **GPIO 21** | Trigger pulse ultrasonik (10 µs) |
| **Echo** | **GPIO 18** | Echo output (disarankan pembagi tegangan 5V ke 3.3V) |
| **OUT** | *(Biarkan Tidak Terhubung / Floating)* | Digunakan jika mode 1 pin; untuk mode dual-pin standar biarkan kosong |

> 💡 **Karakteristik & Keunggulan Sensor SRF05 (HY-SRF05)**:
> - Memiliki 5 pin kaki: VCC, Trig, Echo, OUT, GND.
> - **Pin OUT dibiarkan terbuka (tidak disambung kabel apa pun)** agar beroperasi dalam mode 2 pin standar (Trig & Echo terpisah).
> - Jangkauan pengukuran lebih presisi ($2\text{ cm} - 450\text{ cm}$) dengan resolusi mencapai $2\text{ mm}$.
> 
> 📏 **Karakteristik Wadah Air Besar (Piramida Persegi Terpancung)**:
> - Dimensi: Sisi dasar = $19\text{ cm}$, Sisi atas/tutup = $22\text{ cm}$, Tinggi wadah = $22\text{ cm}$.
> - Volume Maksimal: $V = \frac{22}{3} \times (19^2 + 22^2 + 19 \times 22) = 9.262\text{ cm}^3 \approx \mathbf{9{,}26\text{ Liter}}$ ($9.262\text{ ml}$).
> - Kalibrasi Ultrasonik: $3\text{ cm}$ = Penuh (100%), $22\text{ cm}$ = Kosong (0%).

### C. Sensor Water Level Warna Merah (Air Mangkuk Minum)
| Pin Sensor Merah | Pin ESP32 | Keterangan |
|---|---|---|
| **VCC (+)** | 3.3V (atau 5V) | Catu daya modul sensor |
| **GND (-)** | GND | Ground bersama |
| **Signal (S)** | **GPIO 34** (ADC1_CH6) | Output sinyal analog (0 - 4095) pembacaan kedalaman air mangkuk |

### D. Indikator LED & Buzzer Alarm
| Komponen | Pin ESP32 | Keterangan |
|---|---|---|
| **LED Hijau (LED_GREEN)** | **GPIO 22** | Indikator Sistem Online / Normal |
| **LED Merah (LED_RED)** | **GPIO 23** | Peringatan Air Jerigen Kritis (≤ 20%) |
| **Buzzer Alarm** | **GPIO 25** | Alarm Pengujian Beep dari Web Dashboard |

---

## 3. Diagram Blok Arsitektur Sistem

```mermaid
graph TD
    subgraph "Perangkat Keras (Hardware ESP32)"
        Sens1["Sensor SRF05 Ultrasonik<br/>(Wadah Persegi 9,26 L)"] -->|Ultrasonik Echo| ESP["ESP32 Microcontroller"]
        Sens2["Sensor Water Level Merah<br/>(Air Mangkuk Minum)"] -->|ADC Analog Signal| ESP
        ESP -->|GPIO 27 Relay| Pump1["Pompa Refill<br/>(Jerigen -> Mangkuk)"]
        ESP -->|GPIO 22| LedGreen["LED Hijau (Status Online)"]
        ESP -->|GPIO 23| LedRed["LED Merah (Air <= 20%)"]
        ESP -->|GPIO 25| Buzzer["Buzzer Alarm"]
    end

    subgraph "Protokol Komunikasi Real-Time"
        ESP -->|"MQTT Telemetri (Publish)<br/>Topic: purrflow/petwater/telemetry"| Broker["HiveMQ Public Broker<br/>(broker.hivemq.com)"]
        Broker -->|"MQTT Kontrol Pompa (Subscribe)<br/>Topic: purrflow/petwater/control/pump1"| ESP
    end

    subgraph "Aplikasi Web & Cloud Database"
        Broker <-->|"WebSocket WSS (Port 8884)"| Dashboard["Next.js Web Dashboard<br/>(Portal LMS Praktikum)"]
        Dashboard <-->|"REST API / Realtime CDC"| Supabase[("Supabase PostgreSQL<br/>Tabel: water_logs")]
    end
```

---

## 4. Diagram Alir (Flowchart) Logika Sistem

```mermaid
flowchart TD
    Start(["Mulai Sistem ESP32"]) --> Init["Inisialisasi Pinout GPIO & Sensor"]
    Init --> ConnectWiFi["Koneksi ke Jaringan WiFi"]
    ConnectWiFi --> ConnectMQTT["Koneksi ke Broker HiveMQ WSS"]
    ConnectMQTT --> SubTopic["Subscribe ke: purrflow/petwater/control/pump1 & buzzer"]
    
    SubTopic --> ReadSensors["Baca Ketinggian Jerigen & Sensor Mangkuk"]
    
    ReadSensors --> CheckBowl{"Apakah Mangkuk<br/>Air Rendah (<= 30%)?"}
    CheckBowl -- "Ya" --> ActivatePump1["Nyalakan Pompa Refill<br/>Relay GPIO 27 = ACTIVE"]
    CheckBowl -- "Tidak" --> StopPump1["Matikan Pompa Refill (Standby)<br/>Relay GPIO 27 = OFF"]

    ActivatePump1 --> CheckCmd{"Ada Perintah Manual Web<br/>untuk Pompa Refill?"}
    StopPump1 --> CheckCmd

    CheckCmd -- "Perintah ON" --> TurnOnPump["Nyalakan Pompa (Manual ON)"]
    CheckCmd -- "Perintah OFF" --> TurnOffPump["Matikan Pompa (Manual OFF)"]
    CheckCmd -- "Tidak Ada" --> SendTelemetry

    TurnOnPump --> SendTelemetry["Kirim Paket JSON Telemetri<br/>ke: purrflow/petwater/telemetry"]
    TurnOffPump --> SendTelemetry

    SendTelemetry --> DelayCycle["Delay Loop (3 Detik)"]
    DelayCycle --> ReadSensors
```

---

## 5. Prosedur Pengujian saat Presentasi Praktikum

1. **Pengujian Tanpa Alat Fisik (Mode Demonstrasi)**:
   - Buka web dashboard di `http://localhost:3000`.
   - Buka panel **"Panel Pengujian Praktikum & Simulator Alat"** di bagian bawah.
   - Geser slider volume air (misal ke 10%) untuk membuktikan bahwa indikator berubah otomatis menjadi status peringatan mawar (*rose/red alert*).
   - Tekan tombol **"Simulasi Minum"** pada tabel log untuk membuktikan penambahan riwayat konsumsi air baru.
   - Klik tombol **"Ekspor CSV"** untuk mengunduh berkas laporan konsumsi air.

2. **Pengujian dengan Simulator Hardware Node.js**:
   - Jalankan perintah:
     ```bash
     node scripts/simulate_esp32.js
     ```
   - Geser saklar Pompa 2 pada web dashboard. Di terminal Node.js Anda akan melihat log:
     `📥 [PERINTAH DITERIMA DARI WEB]: "ON"` atau `"OFF"`.

3. **Pengujian dengan Hardware Asli (ESP32)**:
   - Buka Arduino IDE, muat file [`firmware_esp32_example.ino`](file:///d:/KULIAH/semester%205/prakIoT/web_SmartPetWaterDispenser/firmware_esp32_example.ino).
   - Masukkan SSID dan Password WiFi Anda, lalu upload ke ESP32.
   - Dashboard akan langsung menampilkan status **"Broker Terhubung"** dan data live dari sensor fisik.

