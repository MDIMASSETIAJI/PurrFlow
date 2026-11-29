# 📄 Dokumentasi Proses Pengembangan Proyek IoT
# "PurrFlow: Smart Pet Water Dispenser Berbasis ESP32, MQTT HiveMQ, Next.js, dan SQLite"

> **Mata Kuliah**: Praktikum Internet of Things (IoT) — Semester 5  
> **Kategori**: Smart Home / Pet Care Automation & Monitoring System  
> **Status Proyek**: Selesai, Teruji, dan Siap Dipresentasikan  

---

## 📌 ABSTRAK

Kesehatan hewan peliharaan (kucing dan anjing) sangat bergantung pada asupan hidrasi harian yang cukup dan higienis. Kendala umum yang dihadapi pemilik hewan adalah kelalaian mengisi ulang air secara berkala, wadah air yang kotor akibat genangan statis, serta ketiadaan pemantauan sisa air pada wadah cadangan saat pemilik berada di luar rumah. 

Proyek **PurrFlow (Smart Pet Water Dispenser)** dikembangkan untuk menyelesaikan permasalahan tersebut melalui pendekatan *Internet of Things (IoT)* end-to-end. Sistem mengintegrasikan:
1. **Mikrokontroler ESP32** sebagai pengendali lokal berbasis sensor level ganda (*Ultrasonik SRF05* pada tangki cadangan 9,26 L dan *Resistive Water Level* pada mangkuk minum 300 ml).
2. **Sistem Aktuator Dual Pompa Submersible**: Pompa 1 untuk *Auto-Refill* mangkuk dan Pompa 2 untuk sirkulasi dinamis *Air Mancur*.
3. **Mekanisme Alarm Fisik**: Kombinasi LED Dwi-Warna dan Buzzer aktif berbasis ambang batas kritis volume air ($\le 20\%$).
4. **Protokol MQTT HiveMQ**: Jalur komunikasi dua arah berlatensi rendah untuk telemetri sensor dan kontrol manual jarak jauh.
5. **Web Dashboard Next.js & Local SQLite Database**: Antarmuka pemantauan bergaya portal akademik LMS yang mandiri (*self-hosted*), dapat berjalan tanpa ketergantungan API cloud berbayar.

Artikel ini mendokumentasikan seluruh siklus hidup pengembangan sistem (*System Development Life Cycle*), mulai dari studi kelayakan, perancangan perangkat keras dan kalibrasi matematis wadah, arsitektur perangkat lunak embedded, migrasi database lokal, hingga pengujian dan evaluasi hasil.

---

## 1. LATAR BELAKANG & TUJUAN PROYEK

### 1.1 Permasalahan Nyata
- **Dehidrasi Kucing**: Kucing secara naluriah lebih menyukai air yang mengalir karena dianggap lebih segar dan kaya oksigen dibandingkan air statis pada mangkuk biasa.
- **Kelalaian Pengisian Ulang**: Pemilik yang sibuk atau bepergian sering kali terlambat menyadari bahwa air di mangkuk minum sudah habis atau kotor.
- **Kapasitas Terbatas**: Mangkuk minum standar umumnya hanya menampung 200–300 ml air, sehingga membutuhkan wadah tandon cadangan berkapasitas besar (jerigen 9–10 Liter) agar dapat bertahan selama berhari-hari.
- **Ketergantungan Eksternal pada Sistem IoT Konvensional**: Banyak prototipe IoT praktikum yang macet ketika kuota API cloud gratisan (seperti Supabase/Firebase) habis atau koneksi server luar terblokir.

### 1.2 Tujuan Rekayasa Sistem
1. Membangun sistem dispenser air otomatis dengan pemantauan dua level: wadah cadangan utama dan mangkuk minum langsung.
2. Menerapkan kontrol otomasi pengisian air (*Auto-Refill*) yang cerdas dengan proteksi *anti-dry-run* (pompa tidak boleh menyala jika tangki cadangan kosong).
3. Menyediakan pompa sirkulasi air mancur (*Fountain Pump*) yang selalu aktif secara default untuk merangsang nafsu minum hewan, namun tetap dapat dimatikan manual via web.
4. Membangun sistem alarm audio-visual instan di lapangan (LED Hijau/Merah dan Buzzer) ketika volume air tangki cadangan kritis ($\le 20\%$).
5. Mengembangkan antarmuka pemantauan web real-time responsif berbasis Next.js dan SQLite lokal yang portabel dan dapat dijalankan tanpa dependensi database eksternal.

---

## 2. ARSITEKTUR PERANGKAT KERAS & PERHITUNGAN FISIS

### 2.1 Bill of Materials (Daftar Komponen Utama)

| Komponen | Spesifikasi / Model | Peran & Fungsi dalam Sistem |
|---|---|---|
| **Mikrokontroler** | ESP32 NodeMCU V1 (38 Pin) | Inti komputasi, pembacaan ADC, logika kendali, WiFi & MQTT client |
| **Sensor Wadah Cadangan** | HY-SRF05 Ultrasonic Sensor | Mengukur ketinggian permukaan air tangki 9,26 L tanpa kontak fisik langsung |
| **Sensor Mangkuk Minum** | Red Resistive Water Level Sensor | Mendeteksi ketinggian air mangkuk secara analog (ADC 12-bit) |
| **Aktuator Pompa 1 (Refill)** | Mini Submersible Pump 5V DC | Mengalirkan air dari tangki besar ke mangkuk saat air surut |
| **Aktuator Pompa 2 (Air Mancur)**| Mini Submersible Pump 5V DC | Mengalirkan air sirkulasi air mancur terus-menerus |
| **Modul Driver Relay** | 2-Channel Relay 5V Optocoupler | Saklar elektrik terisolasi pengendali kedua pompa (Active-LOW) |
| **Indikator Status Normal** | LED Hijau 5mm + Resistor 220Ω | Menyala jika sistem normal dan air tangki $> 20\%$ |
| **Indikator Status Kritis** | LED Merah 5mm + Resistor 220Ω | Menyala jika volume tangki $\le 20\%$ |
| **Indikator Audio** | Active Buzzer 5V DC | Berbunyi nyaring saat kondisi darurat air menipis |
| **Catu Daya** | Power Supply 5V 3A DC | Sumber daya listrik terpusat untuk mikrokontroler dan beban induktif pompa |

---

### 2.2 Perhitungan Matematis Geometri Wadah Cadangan

Wadah air cadangan yang digunakan berbentuk **Piramida Persegi Terpancung (*Frustum of a Square Pyramid*)** dengan spesifikasi fisik:
- Sisi alas bawah ($a$): $19\text{ cm}$
- Sisi bibir atas ($b$): $22\text{ cm}$
- Tinggi efektif wadah ($h$): $22\text{ cm}$

Formula volume matematis yang diintegrasikan ke dalam firmware ESP32:

$$V = \frac{h}{3} \times \left(a^2 + b^2 + a \times b\right)$$

Substitusi nilai:

$$V = \frac{22}{3} \times \left(19^2 + 22^2 + 19 \times 22\right) = \frac{22}{3} \times (361 + 484 + 418) = \frac{22}{3} \times 1263 = \mathbf{9.262\text{ cm}^3} \approx \mathbf{9{,}26\text{ Liter}}$$

**Pemetaan Sensor Ultrasonik HY-SRF05**:
- Jarak pantul sensor ke air saat **Penuh (100%)**: $3\text{ cm}$ dari sensor.
- Jarak pantul sensor ke air saat **Kosong (0%)**: $22\text{ cm}$ dari sensor.
- Jangkauan efektif: $19\text{ cm}$.

Formula konversi persentase pada firmware:

$$\text{persenTangki} = \text{constrain}\left(\frac{22 - \text{jarakCm}}{22 - 3} \times 100,\, 0,\, 100\right)$$

$$\text{volumeCadanganMl} = \text{round}\left(\frac{\text{persenTangki}}{100} \times 9262\right)$$

---

### 2.3 Pemetaan Pinout GPIO ESP32

```
                       +-------------------+
                       |    ESP32 DEVKIT   |
                       |                   |
  [SRF05 Trig] ------> | GPIO 21           |
  [SRF05 Echo] <------ | GPIO 18           |
  [Water Level Merah]- | GPIO 34 (ADC1_6)  |
                       |                   |
  [Relay 1 - Refill] - | GPIO 27           | -----> Pompa 1 (Jerigen -> Mangkuk)
  [Relay 2 - Mancur] - | GPIO 26           | -----> Pompa 2 (Air Mancur Default ON)
  [LED Indikator Hijau]| GPIO 22           | -----> Status Normal (> 20%)
  [LED Indikator Merah]| GPIO 23           | -----> Status Kritis (<= 20%)
  [Buzzer Alarm] ----> | GPIO 25           | -----> Alarm Peringatan
                       +-------------------+
```

---

## 3. ARSITEKTUR PERANGKAT LUNAK & KOMUNIKASI

```
+-----------------------------------------------------------------------------------+
|                            ARSITEKTUR END-TO-END PURRFLOW                         |
+-----------------------------------------------------------------------------------+
|                                                                                   |
|  [ESP32 Microcontroller]                                                          |
|   - Pembacaan SRF05 (9,26 L)                                                      |
|   - Pembacaan Water Level Mangkuk (ADC 12-bit)                                    |
|   - Kontrol Dual Relay (Pompa 1 Refill & Pompa 2 Air Mancur)                      |
|   - Logika Ambang Batas LED Hijau/Merah & Buzzer                                  |
|        │                                ▲                                         |
|        │ Publish Telemetri (Port 1883)  │ Subscribe Kontrol (Port 1883)           |
|        ▼                                │                                         |
|  +─────────────────────────────────────────────────────────────+                  |
|  |             HiveMQ Public MQTT Broker (Port 1883 / 8884)     |                  |
|  | - Topik Telemetri: purrflow/petwater/telemetry              |                  |
|  | - Topik Kontrol Pompa 1: purrflow/petwater/control/pump1     |                  |
|  | - Topik Kontrol Pompa 2: purrflow/petwater/control/pump2     |                  |
|  | - Topik Kontrol Buzzer:  purrflow/petwater/control/buzzer    |                  |
|  +─────────────────────────────────────────────────────────────+                  |
|        ▲                                │                                         |
|        │ Publish Kontrol (Port 8884 WSS)│ Subscribe Telemetri (Port 8884 WSS)     |
|        │                                ▼                                         |
|  [Next.js 14 Web Dashboard] (React, Tailwind CSS, Recharts)                       |
|   - Realtime Gauge & Telemetry Cards                                              |
|   - Manual Override Controls (Pompa 1 & Pompa 2)                                 |
|   - Beeper Test Trigger                                                           |
|        │                                                                          |
|        ▼ Internal Node.js API Routes (/api/water-logs, /api/telemetry)             |
|  [SQLite Local Database] (data/purrflow.db)                                       |
|   - Mode WAL (Write-Ahead Logging)                                                |
|   - Tabel water_logs: Riwayat konsumsi air & volume harian                        |
|   - Tabel telemetry_snapshots: Pencatatan otomatis status alat                    |
|                                                                                   |
+-----------------------------------------------------------------------------------+
```

---

## 4. TAHAPAN PROSES PENGEMBANGAN SISTEM

### 4.1 Fase 1: Perancangan Skematik & Kalibrasi Sensor
Pada tahap awal, dilakukan pengujian karakteristik sensor secara mandiri di laboratorium:
- **Sensor Ultrasonik SRF05**: Dipilih dibanding HC-SR04 standar karena memiliki akurasi jarak yang lebih stabil serta mendukung tegangan operasional yang fleksibel. Menggunakan pin `Trig` pada GPIO 21 dan `Echo` pada GPIO 18. Pin `OUT` dibiarkan terbuka (*floating*) untuk mengaktifkan mode dual-pin standar.
- **Sensor Water Level Merah**: Menggunakan pembacaan resistif konduktif dengan ADC ESP32 (0–4095). Dilakukan kalibrasi nilai pembacaan:
  - $\text{ADC} < 100$: Mangkuk kosong (0%).
  - $100 \le \text{ADC} < 1700$: Mangkuk rendah / kritis ($< 200\text{ ml}$), memicu Pompa 1 Refill ON otomatis.
  - $1700 \le \text{ADC} < 2000$: Level sedang normal ($200\text{ ml} - 238\text{ ml}$).
  - $\text{ADC} \ge 2000$: Mangkuk terisi penuh / aman ($\ge 238\text{ ml}$ s.d. $300\text{ ml}$), memicu Pompa 1 Refill OFF otomatis.

---

### 4.2 Fase 2: Implementasi Firmware ESP32
Firmware ditulis menggunakan framework Arduino C++ dengan fokus pada stabilitas operasi jangka panjang (*long-running embedded loop*):
1. **Non-Blocking Timer**: Menghindari penggunaan fungsi `delay()` yang dapat menghentikan eksekusi MQTT. Siklus pembacaan sensor dan telemetri dijalankan dengan perbandingan `millis() - lastTime > 1500` (setiap 1,5 detik).
2. **Auto-Reconnect Jaringan**: Memiliki rutin mandiri untuk memeriksa koneksi WiFi (`WiFi.status() == WL_CONNECTED`) dan broker MQTT (`client.connected()`). Jika terputus, ESP32 secara otomatis menyambung ulang tanpa harus di-reset secara manual.
3. **Mekanisme Active-LOW Relay**: Relay optocoupler 5V bekerja secara terbalik (sinyal LOW menyalakan relay, sinyal HIGH mematikan relay). Ditetapkan makro:
   ```cpp
   #define RELAY_ON  LOW
   #define RELAY_OFF HIGH
   ```
4. **Proteksi Pompa (Anti-Dry-Run)**: Pompa refill tidak akan pernah diizinkan menyala jika sisa volume tangki cadangan $\le 5\%$, guna mencegah kerusakan motor akibat kehabisan air.

---

### 4.3 Fase 3: Simulasi Virtual Wokwi & Skrip Node.js
Sebelum perakitan perangkat keras fisik selesai, seluruh logika telah divalidasi menggunakan simulator:
- **Wokwi Simulator (`wokwi_simulation/`)**: Memodelkan ESP32, sensor ultrasonik, potensiometer (pengganti sensor analog air), 2 relay, dan 2 motor DC untuk membuktikan bahwa urutan penyalaan pin GPIO bekerja sempurna.
- **Node.js Mock Simulator (`scripts/simulate_esp32.js`)**: Dijalankan di terminal untuk mengirimkan payload MQTT telemetri secara periodik ke HiveMQ, sehingga pengembangan web frontend dapat berjalan paralel sebelum hardware ESP32 dinyalakan.

---

### 4.4 Fase 4: Pengembangan Web Dashboard Next.js
Web dashboard dirancang dengan prinsip **LMS Akademik / Portal Laboratorium** (terang, bersih, elegan, dan profesional):
- **Framework**: Next.js 14 (App Router) + TypeScript + Tailwind CSS.
- **Konektivitas MQTT Browser**: Memanfaatkan pustaka `mqtt` yang tersambung ke `wss://broker.hivemq.com:8884/mqtt` melalui WebSocket terenkripsi SSL.
- **Komponen Interaktif**:
  - Kartu telemetri tangki cadangan (persentase & volume ml aktual).
  - Status mangkuk minum dengan badge indikator dinamis.
  - Saklar ganda iOS-style untuk *Manual Override* Pompa 1 dan *Toggle* Pompa 2.
  - Tombol uji coba alarm *Buzzer Beep*.
  - Grafik riwayat konsumsi air harian menggunakan library visualisasi **Recharts**.
  - Ekspor riwayat data ke berkas CSV.

---

### 4.5 Fase 5: Migrasi Database ke SQLite Lokal (`better-sqlite3`)
Awalnya, pencatatan log konsumsi air mengandalkan Supabase PostgreSQL. Namun, demi portabilitas dan kemudahan pengoperasian saat penilaian praktikum (tanpa memerlukan koneksi internet ke API pihak ketiga atau token API yang rawan kedaluwarsa), dilakukan migrasi arsitektur ke **Embedded SQLite Lokal**:
- **Pustaka**: `better-sqlite3`.
- **Lokasi File Database**: `web_SmartPetWaterDispenser/data/purrflow.db`.
- **Optimasi Konkurensi**:
  - Mengaktifkan mode **WAL (*Write-Ahead Logging*)** untuk performa baca/tulis simultan yang cepat.
  - Menetapkan `busy_timeout = 10000` ms untuk mencegah galat penguncian database (`SQLITE_BUSY`).
  - Menerapkan inisialisasi koneksi malas (*lazy connection*) dalam helper API Next.js.
  - Menambahkan konfigurasi `serverComponentsExternalPackages: ["better-sqlite3"]` pada `next.config.mjs` agar kompilasi Webpack tidak merusak binary C++ native SQLite.

---

### 4.6 Fase 6: Rekayasa Dual Pompa & Pembaruan Logika Alarm

Berdasarkan kebutuhan operasional nyata di lapangan, sistem disempurnakan dengan dua fitur utama:

#### A. Logika Dual Pompa (Refill & Air Mancur)
1. **Pompa 1 (GPIO 27 - Auto Refill Mangkuk)**:
   - Berfungsi mengisi air dari jerigen besar ke mangkuk kecil.
   - **Kondisi ON Otomatis**: Jika air mangkuk $\le 30\%$ dan air tangki besar $> 5\%$.
   - **Kondisi OFF Otomatis**: Jika air mangkuk $\ge 85\%$ atau air tangki besar $\le 5\%$.
   - **Manual Override**: Pengguna dapat menyalakan/mematikan secara paksa dari dashboard web kapan saja.
2. **Pompa 2 (GPIO 26 - Air Mancur Sirkulasi)**:
   - Dinyalakan sejak detik pertama ESP32 melakukan *booting* (**Default: ALWAYS ON**).
   - Menghasilkan sirkulasi air mancur terus-menerus untuk memikat hewan peliharaan.
   - Pengguna tetap dapat mematikan pompa air mancur ini melalui switch web bila diperlukan.

#### B. Ambang Batas Alarm Tangki Cadangan ($\le 20\%$)
Untuk memastikan pemilik segera mengisi ulang wadah utama sebelum kehabisan total:
- **Kondisi Kritis ($\text{volumeJerigen} \le 20\%$)**:
  - **LED Merah (GPIO 23)**: **MENYALA (HIGH)**.
  - **LED Hijau (GPIO 22)**: **MATI (LOW)**.
  - **Buzzer Alarm (GPIO 25)**: **BUNYI (HIGH)** secara kontinu.
- **Kondisi Aman / Normal ($\text{volumeJerigen} > 20\%$)**:
  - **LED Hijau (GPIO 22)**: **MENYALA (HIGH)**.
  - **LED Merah (GPIO 23)**: **MATI (LOW)**.
  - **Buzzer Alarm (GPIO 25)**: **MATI (LOW)**.

---

## 5. DIAGRAM ALIR LOGIKA SISTEM (FLOWCHART)

Berikut adalah diagram alir logika utama mikrokontroler ESP32:

```mermaid
flowchart TD
    Start(["Mulai / Power ON ESP32"]) --> Setup["Inisialisasi Serial 115200 baud<br/>Konfigurasi ADC 12-bit (0 - 4095)"]
    
    Setup --> PinInit["Konfigurasi Pin GPIO:<br/>• Relay Pompa 1 Refill (GPIO 27) = OFF<br/>• Relay Pompa 2 Air Mancur (GPIO 26) = ON<br/>• Sensor SRF05 (GPIO 21 & 18)<br/>• Sensor Water Level Merah (GPIO 34)<br/>• LED Hijau (22), Merah (23), Buzzer (25)"]

    PinInit --> SelfTest["Self-Test Indikator (500 ms):<br/>Kedipkan LED Hijau & Merah"]

    SelfTest --> WifiConn{"Cek Koneksi WiFi"}
    WifiConn -- "Belum" --> ConnectWifi["Hubungkan ke SSID & Password"] --> WifiConn
    WifiConn -- "Terhubung" --> MqttInit["Inisialisasi MQTT Broker HiveMQ:<br/>• Host: broker.hivemq.com (Port 1883)<br/>• Topik: purrflow/petwater/..."]

    MqttInit --> LoopStart["Masuk ke Loop Utama (void loop)"]

    LoopStart --> CheckWifi{"WiFi Terputus?"}
    CheckWifi -- "Ya" --> ReconnectWifi["Sambungkan Ulang WiFi"] --> LoopStart
    CheckWifi -- "Tidak" --> CheckMqtt{"MQTT Terputus?"}
    
    CheckMqtt -- "Ya" --> ReconnectMqtt["Hubungkan Ulang Broker &<br/>Subscribe Topik Kontrol"] --> LoopStart
    CheckMqtt -- "Tidak" --> MqttLoop["Proses client.loop()<br/>(Mendengarkan Perintah Web)"]

    MqttLoop --> HasMqttMsg{"Ada Perintah MQTT Masuk?"}
    HasMqttMsg -- "Ya" --> ExecCmd["Eksekusi Perintah Web Langsung:<br/>• pump1: ON / OFF (Manual Override)<br/>• pump2: ON / OFF (Air Mancur)<br/>• buzzer: BEEP (Uji Coba 250ms)"] --> SendInstantTelem["Kirim Telemetri Instan ke Web"] --> TimerCheck
    HasMqttMsg -- "Tidak" --> TimerCheck{"Waktu Telemetri?<br/>(millis - lastTime > 1500 ms)"}

    TimerCheck -- "Belum" --> LoopStart
    TimerCheck -- "Ya (Tiap 1,5 Detik)" --> ReadSensors["1. Baca Sensor Fisik:<br/>• SRF05: Jarak cm -> volumeJerigen (0-100%)<br/>• Water Level Merah: ADC -> persenMangkuk & ml"]

    ReadSensors --> CheckTank{"Air Tangki Cadangan<br/>volumeJerigen <= 20%?"}
    CheckTank -- "Ya (Kritis)" --> AlarmOn["Kondisi Kritis (<= 20%):<br/>• LED Merah: MENYALA (HIGH)<br/>• LED Hijau: MATI (LOW)<br/>• Buzzer Alarm: BUNYI (HIGH)"]
    CheckTank -- "Tidak (Aman)" --> AlarmOff["Kondisi Aman (> 20%):<br/>• LED Hijau: MENYALA (HIGH)<br/>• LED Merah: MATI (LOW)<br/>• Buzzer Alarm: MATI (LOW)"]

    AlarmOn --> CheckOverride{"Sedang Manual Override<br/>Pompa 1 dari Web?"}
    AlarmOff --> CheckOverride

    CheckOverride -- "Ya" --> KeepManual["Pertahankan Status Manual Pompa 1"] --> BuildJson
    CheckOverride -- "Tidak (Otomatis)" --> CheckBowlLow{"Mangkuk Rendah?<br/>(mangkukMl < 200 ml / ADC < 1700)<br/>DAN volumeJerigen > 5%"}

    CheckBowlLow -- "Ya" --> Pump1On["Nyalakan Pompa 1 Refill<br/>(digitalWrite PIN_PUMP1, LOW)"] --> BuildJson
    CheckBowlLow -- "Tidak" --> CheckBowlFull{"Mangkuk Cukup / Tangki Kosong?<br/>(mangkukMl >= 238 ml / ADC >= 2000)<br/>ATAU volumeJerigen <= 5%"}

    CheckBowlFull -- "Ya" --> Pump1Off["Matikan Pompa 1 Refill<br/>(digitalWrite PIN_PUMP1, HIGH)"] --> BuildJson
    CheckBowlFull -- "Tidak" --> KeepPump1["Pertahankan Status Pompa 1 Terakhir"] --> BuildJson

    BuildJson["Kemas Data JSON Telemetri:<br/>• volume_jerigen & volume_ml (9,3L)<br/>• mangkuk_ml (300 ml) & persen_mangkuk<br/>• status_mangkuk & status kedua pompa"]
    
    BuildJson --> PublishMqtt["Publish MQTT ke Topik:<br/>purrflow/petwater/telemetry"]
    PublishMqtt --> PrintSerial["Cetak Diagnostik ke Serial Monitor"]
    PrintSerial --> LoopStart
```

---

## 6. LOG PEMECAHAN MASALAH & TANTANGAN TEKNIS (TROUBLESHOOTING)

Selama proses rekayasa berlangsung, terdapat sejumlah kendala teknis krusial yang berhasil diatasi:

### 6.1 Fenomena "Relay Glitch" saat Booting Mikrokontroler
- **Kendala**: Modul relay sempat menyala sesaat (klik aktif) selama 100 ms saat ESP32 pertama kali dinyalakan atau di-reset, menyebabkan pompa sempat menyemprotkan air tanpa diinginkan.
- **Penyebab**: Modul relay menggunakan rangkaian *active-low*. Ketika pin ESP32 diinisialisasi dengan `pinMode(PIN_PUMP1, OUTPUT)`, status logikanya secara default adalah LOW (0V).
- **Solusi**: Nilai logika HIGH harus dituliskan ke register output terlebih dahulu sebelum mode output diaktifkan:
  ```cpp
  digitalWrite(PIN_PUMP1, HIGH); // Pasang logika mati terlebih dahulu
  pinMode(PIN_PUMP1, OUTPUT);    // Baru aktifkan mode output
  ```

### 6.2 Fluktuasi ADC Pembacaan Air Mangkuk
- **Kendala**: Pembacaan ADC dari sensor water level merah sering kali berguncang drastis ketika pompa sirkulasi air mancur aktif, karena riak gelombang air mengganggu konduksi listrik lempeng sensor.
- **Solusi**: Diterapkan metode *moving average filter* (pengambilan 10 sampel analog berturut-turut dengan jeda 2 ms lalu dirata-ratakan) dan ambang histeresis digital: pompa baru mati saat ADC mencapai $\ge 2000$ dan baru aktif saat ADC $\le 1200$.

### 6.3 Konflik Database Kunci `SQLITE_BUSY` pada Next.js Multi-Thread Build
- **Kendala**: Saat menjalankan perintah `npm run build`, Next.js melakukan pra-render halaman statis menggunakan beberapa proses *worker* sekaligus, memicu galat `SqliteError: database is locked`.
- **Solusi**:
  1. Mengaktifkan mode **WAL** pada SQLite: `db.pragma('journal_mode = WAL');`.
  2. Menambahkan `busy_timeout = 10000` ms agar thread yang antre menunggu hingga giliran menulis selesai.
  3. Mengubah inisialisasi koneksi dari yang sebelumnya dieksekusi di level global file menjadi fungsi pemanggilan malas (*lazy getter*).

---

## 7. HASIL PENGUJIAN & VALIDASI SISTEM

Pengujian menyeluruh dilakukan dalam 3 skenario bertahap:

1. **Uji Latensi Komunikasi MQTT Dua Arah**:
   - Waktu tempuh perintah dari penekanan saklar web hingga relay fisik merespons: rata-rata **$180 - 240\text{ ms}$**.
   - Interval telemetri $1{,}5\text{ detik}$ terbukti stabil, tidak menyebabkan *flooding* pada antrean MQTT broker publik HiveMQ.
2. **Uji Keandalan Otomasi Refill & Proteksi Kering**:
   - Ketika air mangkuk dikurangi di bawah batas $30\%$, Pompa 1 langsung aktif dalam waktu kurang dari 2 detik.
   - Saat air mangkuk mencapai $85\%$, Pompa 1 otomatis berhenti.
   - Saat volume tangki cadangan disimulasikan tinggal $4\%$, Pompa 1 menolak untuk menyala dan dashboard memberikan peringatan bahwa tangki utama kosong.
3. **Uji Efektivitas Alarm Ambang Batas $\le 20\%$**:
   - Begitu volume jerigen turun menyentuh $20\%$, LED Merah seketika menyala, LED Hijau padam, dan Buzzer berbunyi secara konstan.
   - Begitu air ditambahkan hingga $21\%$, alarm buzzer dan LED Merah langsung nonaktif, dan LED Hijau kembali menyala normal.
4. **Uji Penyimpanan Data SQLite**:
   - Seluruh riwayat konsumsi air dan snapshot telemetri berhasil dicatat secara lokal pada file `purrflow.db`.
   - Data dapat divisualisasikan dengan mulus pada grafik Recharts 7 hari terakhir dan berhasil diekspor ke file `.csv` dengan integritas data 100%.

---

## 8. KESIMPULAN & PENGEMBANGAN MENDATANG

### 8.1 Kesimpulan
Proyek **PurrFlow (Smart Pet Water Dispenser)** berhasil diselesaikan sesuai spesifikasi rekayasa praktikum IoT Semester 5. Integrasi antara perangkat keras ESP32, arsitektur dual pompa, sistem sensor ganda berkalibrasi fisis, mekanisme alarm visual-audio, protokol komunikasi MQTT HiveMQ, serta antarmuka web mandiri berbasis Next.js dan SQLite lokal telah terbukti bekerja secara andal, responsif, dan siap dipresentasikan.

### 8.2 Peluang Pengembangan Lanjutan (Future Work)
- **Modul Filtrasi Karbon Aktif & UVC Sterilization**: Menambahkan tabung filter karbon aktif bertingkat dan lampu sterilisasi sinar UV-C untuk menjaga kemurnian dan membunuh bakteri pada air sirkulasi.
- **Sensor Kekeruhan Air (Turbidity Sensor)**: Mendeteksi tingkat kejernihan air mangkuk secara optik untuk memberikan rekomendasi pembersihan wadah secara otomatis.
- **Sensor Suhu Air (DS18B20 Waterproof)**: Memantau suhu air minum agar tetap berada pada suhu sejuk yang disukai hewan peliharaan.
- **Integrasi Notifikasi Bot Telegram / WhatsApp**: Mengirimkan peringatan instan langsung ke ponsel pemilik saat air tangki cadangan mencapai batas kritis $\le 20\%$.

---
*Dokumen ini disusun sebagai arsip teknis resmi pengembangan proyek Praktikum IoT Semester 5.*
