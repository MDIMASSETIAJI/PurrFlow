# 🐾 Panduan Simulasi Wokwi — PurrFlow ESP32

Folder ini berisi berkas lengkap untuk menjalankan simulasi **PurrFlow - Smart Pet Water Dispenser** di browser tanpa perlu merakit hardware fisik.

Simulasi ini **terhubung langsung secara real-time** ke Web Dashboard Next.js Anda melalui broker MQTT publik HiveMQ!

---

## 📌 Pinout Hardware (Telah Disesuaikan):
- **Pompa 1 Refill (Relay IN1)**: **GPIO 27** (Active-LOW: LOW=ON, HIGH=OFF)
- **Pompa 2 Air Mancur (Relay IN2)**: **GPIO 26** (Active-LOW: Default SELALU ON)
- **Sensor Ultrasonik SRF05**: Trig = **GPIO 21**, Echo = **GPIO 18**
- **Sensor Air Mangkuk**: **GPIO 34** (Potensiometer)
- **LED Hijau (Online)**: **GPIO 22**
- **LED Merah (Air Kritis <=20%)**: **GPIO 23**
- **Buzzer Alarm**: **GPIO 25**

---

## 📁 Berkas yang Disiapkan:

1. **`sketch.ino`**: Kode program ESP32 yang disesuaikan untuk simulasi Wokwi (WiFi: `Wokwi-GUEST`, HiveMQ: `broker.hivemq.com`).
2. **`diagram.json`**: Skematik virtual interkoneksi kabel dan komponen lengkap (ESP32, Sensor Ultrasonik, Potensiometer air mangkuk, Modul Relay, Motor Pompa DC, LED Hijau, LED Merah, dan Buzzer).
3. **`libraries.txt`**: Daftar library yang dibutuhkan (`PubSubClient`, `ArduinoJson`).

---

## 🚀 Cara Menjalankan di Wokwi (2 Menit):

1. Buka situs [https://wokwi.com](https://wokwi.com) dan buat proyek baru: **ESP32** (pilih template Arduino ESP32).
2. Di tab **sketch.ino**: Salin seluruh isi berkas `sketch.ino` ini, lalu tempel (*paste*) ke Wokwi.
3. Di tab **diagram.json**: Ganti seluruh isinya dengan berkas `diagram.json` ini. Seluruh komponen akan langsung terpasang dan tersambung otomatis dengan rapi.
4. Tambahkan Library di tab **Library Manager** (ikon tumpukan buku):
   - `PubSubClient` (oleh Nick O'Leary)
   - `ArduinoJson` (oleh Benoit Blanchon)
5. Klik tombol **Play (Tombol Hijau Start Simulation)**.
