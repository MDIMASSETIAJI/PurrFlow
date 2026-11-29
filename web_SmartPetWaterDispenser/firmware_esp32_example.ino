/*
  ============================================================
  PurrFlow - Smart Pet Water Dispenser
  Firmware ESP32 (Arduino IDE)
  ============================================================
  Komunikasi MQTT HiveMQ (Dua Arah / Bi-Directional):
  1. Publish Telemetri : purrflow/petwater/telemetry
  2. Subscribe Pompa 1 : purrflow/petwater/control/pump1 (ON / OFF - Pompa Refill Mangkuk)
  3. Subscribe Pompa 2 : purrflow/petwater/control/pump2 (ON / OFF - Pompa Air Mancur)
  4. Subscribe Buzzer  : purrflow/petwater/control/buzzer (BEEP)

  Broker: broker.hivemq.com (Port 1883 TCP standar)
*/

#include <WiFi.h>
#include <PubSubClient.h>
#include <ArduinoJson.h>

// ==========================================
// 1. KONFIGURASI WIFI & MQTT BROKER
// ==========================================
const char* ssid = "KONTRAKIN";         // Ganti dengan nama WiFi Anda
const char* password = "Bismillahselalu"; // Ganti dengan password WiFi Anda

const char* mqtt_server = "broker.hivemq.com";
const int mqtt_port = 1883;

// Topik MQTT (Harus sama persis dengan Web Dashboard)
const char* TOPIC_TELEMETRY = "purrflow/petwater/telemetry";
const char* TOPIC_CONTROL_PUMP1 = "purrflow/petwater/control/pump1";
const char* TOPIC_CONTROL_PUMP2 = "purrflow/petwater/control/pump2";
const char* TOPIC_CONTROL_BUZZER = "purrflow/petwater/control/buzzer";

// ==========================================
// 2. PEMETAAN PIN HARDWARE (GPIO ESP32)
// ==========================================
// A. Aktuator Pompa via Relay (2 Channel Relay)
const int PIN_PUMP1 = 27; // Pompa 1: Refill Mangkuk (Relay IN1)
const int PIN_PUMP = PIN_PUMP1; // Alias kompatibilitas
const int PIN_PUMP2 = 26; // Pompa 2: Air Mancur / Water Fountain (Relay IN2)

// B. Sensor Air Cadangan: Sensor Ultrasonik SRF05 (HY-SRF05)
// Mode 2 Pin Standar: Trig ke GPIO 5, Echo ke GPIO 18 (Pin OUT pada modul dibiarkan kosong/floating)
const int PIN_TRIG = 21;   // Trigger Ultrasonic SRF05
const int PIN_ECHO = 18;  // Echo Ultrasonic SRF05

// C. Sensor Air Mangkuk: Sensor Water Level Warna Merah
const int PIN_WATER_LEVEL_MERAH = 34; // Pin Sinyal Analog (ADC1_CH6)

// D. Indikator LED & Buzzer (Sesuai Pin Fisik Terbaru)
const int LED_GREEN = 22;  // Pin 22 untuk LED Hijau (Status Online / Normal)
const int LED_RED = 23;    // Pin 23 untuk LED Merah (Peringatan Air Jerigen <= 20%)
const int PIN_BUZZER = 25; // Pin 14 untuk Buzzer Alarm

// Alias agar kompatibel dengan seluruh fungsi kode
const int PIN_LED_HIJAU = LED_GREEN;
const int PIN_LED_MERAH = LED_RED;

// Pengaturan Logika Relay (Active-LOW untuk modul relay 5V optocoupler):
// Relay menyala & pompa mengalir saat ditarik ke LOW (0V)
// Relay mati & pompa berhenti saat diberi sinyal HIGH (3.3V)
#define RELAY_ON  LOW
#define RELAY_OFF HIGH

// ==========================================
// 3. VARIABEL STATE & INSTANCE
// ==========================================
WiFiClient espClient;
PubSubClient client(espClient);

unsigned long lastTelemetryTime = 0;
const long telemetryInterval = 1500; // Kirim telemetri tiap 1.5 detik (Real-time & responsif)

bool pump1ManualOverride = false;
bool pump1State = false; // Status Pompa 1 Refill (false = OFF/STANDBY, true = ON)
bool pump2State = true;  // Status Pompa 2 Air Mancur (Default: SELALU ON / Mengalir)

// ==========================================
// 4. FUNGSI KONEKSI WIFI
// ==========================================
void setup_wifi() {
  delay(10);
  Serial.println();
  Serial.print("Menghubungkan ke WiFi: ");
  Serial.println(ssid);

  WiFi.mode(WIFI_STA);
  WiFi.begin(ssid, password);

  int attempts = 0;
  while (WiFi.status() != WL_CONNECTED && attempts < 30) {
    delay(500);
    Serial.print(".");
    attempts++;
  }

  if (WiFi.status() == WL_CONNECTED) {
    Serial.println("\n[WiFi] Berhasil Terhubung!");
    Serial.print("[WiFi] IP Address: ");
    Serial.println(WiFi.localIP());
  } else {
    Serial.println("\n[WiFi] Gagal terhubung ke WiFi. Periksa SSID & Password.");
    digitalWrite(PIN_LED_HIJAU, LOW);
  }
}

// Forward declaration agar sendTelemetryNow() bisa dipanggil di callback()
void sendTelemetryNow();

// ==========================================
// 5. CALLBACK: MENERIMA PERINTAH DARI WEB DASHBOARD
// ==========================================
void callback(char* topic, byte* payload, unsigned int length) {
  String message = "";
  for (int i = 0; i < length; i++) {
    message += (char)payload[i];
  }
  message.trim();

  Serial.print("\n📥 [MQTT Masuk] Topik: ");
  Serial.print(topic);
  Serial.print(" | Pesan: ");
  Serial.println(message);

  // Perintah Kontrol Pompa Refill (GPIO 27)
  if (String(topic) == TOPIC_CONTROL_PUMP1) {
    pump1ManualOverride = true;
    if (message == "ON") {
      pump1State = true;
      digitalWrite(PIN_PUMP, RELAY_ON);
      Serial.println("⚡ [RELE GPIO 27] Pompa Refill DINYALAKAN (Sinyal: LOW) -> Pompa Mengalir!");
    } else if (message == "OFF") {
      pump1State = false;
      digitalWrite(PIN_PUMP, RELAY_OFF);
      Serial.println("🛑 [RELE GPIO 27] Pompa Refill DIMATIKAN (Sinyal: HIGH) -> Pompa Berhenti!");
    }
    // Langsung kirim konfirmasi telemetri instan ke Web
    sendTelemetryNow();
  }

  // Perintah Kontrol Pompa 2 Air Mancur (GPIO 26) - Kendali Manual lewat Web
  if (String(topic) == TOPIC_CONTROL_PUMP2) {
    if (message == "ON") {
      pump2State = true;
      digitalWrite(PIN_PUMP2, RELAY_ON);
      Serial.println("⛲ [RELE GPIO 26] Pompa 2 (Air Mancur) DINYALAKAN (ON)!");
    } else if (message == "OFF") {
      pump2State = false;
      digitalWrite(PIN_PUMP2, RELAY_OFF);
      Serial.println("🛑 [RELE GPIO 26] Pompa 2 (Air Mancur) DIMATIKAN (OFF) lewat Web!");
    }
    sendTelemetryNow();
  }

  // Perintah Uji Coba Buzzer Beep
  if (String(topic) == TOPIC_CONTROL_BUZZER) {
    Serial.println("🔊 Uji coba buzzer dipicu dari Web!");
    digitalWrite(PIN_BUZZER, HIGH);
    delay(250);
    digitalWrite(PIN_BUZZER, LOW);
  }
}

// ==========================================
// 6. FUNGSI KONEKSI KE BROKER MQTT
// ==========================================
unsigned long lastReconnectAttempt = 0;

void reconnect() {
  if (client.connected()) return;

  unsigned long now = millis();
  if (now - lastReconnectAttempt < 3000) return; // Jeda 3 detik antar percobaan
  lastReconnectAttempt = now;

  Serial.print("[MQTT] Menghubungkan ke broker HiveMQ...");
  // Gunakan MAC address konsisten agar sesi koneksi stabil & tidak terputus-putus
  String clientId = "PurrFlow_ESP32_" + WiFi.macAddress();
  clientId.replace(":", "");

  if (client.connect(clientId.c_str())) {
    Serial.println(" Terhubung!");
    // Subscribe ke topik kontrol pompa 1, pompa 2, & buzzer
    client.subscribe(TOPIC_CONTROL_PUMP1);
    client.subscribe(TOPIC_CONTROL_PUMP2);
    client.subscribe(TOPIC_CONTROL_BUZZER);
    Serial.println("[MQTT] Berhasil subscribe ke topik kontrol pompa 1, pompa 2, & buzzer.");
  } else {
    Serial.print(" Gagal, rc=");
    Serial.print(client.state());
    Serial.println(" (Akan mencoba lagi nanti)");
  }
}

// ==========================================
// 7. PEMBACAAN SENSOR ULTRASONIK SRF05 (Wadah Persegi 9,26 Liter / 9.262 ml)
// Dimensi Fisik: Dasar 19x19 cm, Tutup 22x22 cm, Tinggi 22 cm
// ==========================================
static float lastMeasuredDistanceCm = 0.0;
static int lastValidJerigenPct = 0; // Inisialisasi awal 0 (bukan nilai palsu/fallback)

int readJerigenPercentage() {
  // Pastikan pin Trig LOW sebelum pulsa
  digitalWrite(PIN_TRIG, LOW);
  delayMicroseconds(2);
  digitalWrite(PIN_TRIG, HIGH);
  delayMicroseconds(10);
  digitalWrite(PIN_TRIG, LOW);

  // Baca pantulan gelombang (timeout 30ms ~ 5 meter)
  long duration = pulseIn(PIN_ECHO, HIGH, 30000);

  if (duration == 0) {
    Serial.println("⚠️ [SRF05 Timeout] Sensor tidak merespon (duration = 0)!");
    Serial.println("   └─> Pastikan VCC ke 5V (VIN), Trig=GPIO 21, Echo=GPIO 18, dan pin OUT KOSONG.");
    return 0; // Sensor offline / tidak ada pantulan -> 0% murni tanpa data palsu
  }

  // Hitung jarak nyata dalam cm
  float distanceCm = (duration * 0.0343) / 2.0;
  lastMeasuredDistanceCm = distanceCm;

  // Filter pembacaan fisik (antara 2 cm s.d 60 cm)
  if (distanceCm >= 2.0 && distanceCm <= 60.0) {
    int pct = 0;
    if (distanceCm <= 3.0) {
      pct = 100; // Air penuh (jarak ≤ 3 cm ke sensor)
    } else if (distanceCm >= 22.0) {
      pct = 0;   // Wadah kosong (jarak ≥ 22 cm ke dasar wadah)
    } else {
      // Pemetaan proporsional ketinggian air ke volume persen
      pct = map((int)distanceCm, 22, 3, 0, 100);
    }
    lastValidJerigenPct = constrain(pct, 0, 100);

    Serial.print("📏 [SRF05 Sensor Jarak] Jarak pantul: ");
    Serial.print(distanceCm, 1);
    Serial.print(" cm | Volume Terhitung: ");
    Serial.print(lastValidJerigenPct);
    Serial.println("%");

    return lastValidJerigenPct;
  } else {
    Serial.print("⚠️ [SRF05 Out-of-Range] Jarak di luar batas: ");
    Serial.print(distanceCm, 1);
    Serial.println(" cm");
    return 0;
  }
}

// ==========================================
// 8. PEMBACAAN SENSOR WATER LEVEL (Air Mangkuk - Mililiter & Persen)
// Wadah Mangkuk: Panjang = 16 cm, Lebar = 8 cm, Tinggi = 4.5 cm
// Volume Maksimal = 16 x 8 x 4.5 = 576 cm³ = 576 ml
// ==========================================
const int BOWL_CAPACITY_ML = 576; // Kapasitas mangkuk penuh = 576 ml

// PENGATURAN KALIBRASI HARDWARE SENSOR MANGKUK:
// 1. SENSOR_BOWL_INVERTED:
//    - false : Jika saat KERING nilai ADC rendah (< 300) dan saat PENUH nilai ADC tinggi (> 2000). (Default sebagian besar sensor)
//    - true  : Jika saat KERING nilai ADC tinggi (> 3000 / 4095) dan saat PENUH nilai ADC rendah. (Active-LOW / Pull-Up)
const bool SENSOR_BOWL_INVERTED = false;

// 2. Ambang Batas ADC ESP32 (0 - 4095):
//    - ADC_BOWL_DRY  : Toleransi nilai ADC saat mangkuk kosong (misal noise 0 - 350 dianggap 0%)
//    - ADC_BOWL_FULL : Nilai ADC saat mangkuk terendam air penuh
const int ADC_BOWL_DRY = 350;    // Di bawah 350 murni dianggap KERING (0%)
const int ADC_BOWL_FULL = 2800;  // Nilai saat mangkuk terisi air penuh (100% / 576 ml)

// Fungsi membaca nilai ADC dengan filter rata-rata (Oversampling 8x agar pembacaan stabil & bebas noise)
int readBowlRawADC() {
  long total = 0;
  for (int i = 0; i < 8; i++) {
    total += analogRead(PIN_WATER_LEVEL_MERAH);
    delay(2);
  }
  return (int)(total / 8);
}

int readBowlPercentage() {
  int nilaiMentah = readBowlRawADC();
  
  if (SENSOR_BOWL_INVERTED) {
    // Mode Inverted (Kering = ADC Tinggi / 4095, Penuh = ADC Rendah)
    if (nilaiMentah >= ADC_BOWL_FULL) return 0;
    int pct = map(nilaiMentah, ADC_BOWL_FULL, ADC_BOWL_DRY, 0, 100);
    return constrain(pct, 0, 100);
  } else {
    // Mode Normal (Kering = ADC Rendah <= 350, Penuh = ADC Tinggi >= 2800)
    if (nilaiMentah <= ADC_BOWL_DRY) return 0; // Mangkuk kosong murni = 0%
    int pct = map(nilaiMentah, ADC_BOWL_DRY, ADC_BOWL_FULL, 0, 100);
    return constrain(pct, 0, 100);
  }
}

int readBowlMl() {
  int pct = readBowlPercentage();
  return (pct * BOWL_CAPACITY_ML) / 100;
}

String readBowlStatus(int nilaiMentah) {
  int pct = readBowlPercentage();
  if (pct == 0) {
    return "Kering (Tidak ada air)";
  } else if (pct <= 30) {
    return "Air Rendah";
  } else if (pct <= 80) {
    return "Air Sedang";
  } else {
    return "Air Penuh";
  }
}

// ==========================================
// 9. SETUP AWAL
// ==========================================
void setup() {
  Serial.begin(115200);
  delay(100);

  // Konfigurasi resolusi ADC ESP32 12-bit (0 - 4095) & Attenuasi penuh (0 - 3.3V)
  analogReadResolution(12);
  analogSetPinAttenuation(PIN_WATER_LEVEL_MERAH, ADC_11db);

  Serial.println("\n==============================================");
  Serial.println("🐾 PurrFlow - Smart Pet Water Dispenser ESP32");
  Serial.println("==============================================");

  // Konfigurasi Pin Mode & Inisialisasi Aman
  digitalWrite(PIN_PUMP1, RELAY_OFF); // Pompa 1 (Refill) awal: STANDBY (Relay OFF)
  pinMode(PIN_PUMP1, OUTPUT);

  // Pompa 2 (Air Mancur): Selalu ON sejak awal (Active-LOW: RELAY_ON)
  digitalWrite(PIN_PUMP2, RELAY_ON);
  pinMode(PIN_PUMP2, OUTPUT);
  pump2State = true;

  pinMode(PIN_TRIG, OUTPUT);
  pinMode(PIN_ECHO, INPUT);
  pinMode(PIN_WATER_LEVEL_MERAH, INPUT);
  pinMode(PIN_LED_HIJAU, OUTPUT);
  pinMode(PIN_LED_MERAH, OUTPUT);
  pinMode(PIN_BUZZER, OUTPUT);

  // Status awal aktuator & Uji Coba Lampu LED (Self-Test 500ms)
  digitalWrite(PIN_PUMP1, RELAY_OFF);
  digitalWrite(PIN_PUMP2, RELAY_ON); // Pompa 2 tetap menyala
  digitalWrite(PIN_LED_HIJAU, HIGH); // Nyalakan sebentar untuk tes LED
  digitalWrite(PIN_LED_MERAH, HIGH);
  delay(500);
  digitalWrite(PIN_LED_HIJAU, LOW);
  digitalWrite(PIN_LED_MERAH, LOW);
  digitalWrite(PIN_BUZZER, LOW);

  // Koneksi Jaringan
  setup_wifi();
  client.setServer(mqtt_server, mqtt_port);
  client.setCallback(callback);
  client.setBufferSize(512); // PENTING: default PubSubClient hanya 128 byte, payload JSON ~165 byte!
  client.setKeepAlive(15);
}

// ==========================================
// 10. LOOP UTAMA
// ==========================================
void loop() {
  // Cek koneksi WiFi
  if (WiFi.status() != WL_CONNECTED) {
    digitalWrite(PIN_LED_HIJAU, LOW);
    setup_wifi();
  }

  // Cek koneksi MQTT
  if (!client.connected()) {
    reconnect();
  }
  client.loop();

  // Pengiriman Telemetri Berkala (Tiap 3 Detik)
  unsigned long now = millis();
  if (now - lastTelemetryTime > telemetryInterval) {
    lastTelemetryTime = now;

    // 1. Baca Sensor Fisik
    int volumeJerigen = readJerigenPercentage();
    int adcMangkuk = readBowlRawADC();
    int persenMangkuk = readBowlPercentage();
    int mangkukMl = readBowlMl();
    String statusMangkuk = readBowlStatus(adcMangkuk);

    // Tampilkan diagnostik sensor mangkuk di Serial Monitor
    Serial.print("🥣 [Sensor Mangkuk] Nilai ADC: ");
    Serial.print(adcMangkuk);
    Serial.print(" | Level Air: ");
    Serial.print(mangkukMl);
    Serial.print(" ml (");
    Serial.print(persenMangkuk);
    Serial.print("%) | Status: ");
    Serial.println(statusMangkuk);

    // 2. Kontrol Indikator Status Air Tangki Besar (Jerigen) & Buzzer Alarm
    if (volumeJerigen <= 20) {
      // Kondisi Kritis (<= 20%): Hanya LED Merah yang menyala & Buzzer berbunyi
      digitalWrite(PIN_LED_MERAH, HIGH);
      digitalWrite(PIN_LED_HIJAU, LOW);
      digitalWrite(PIN_BUZZER, HIGH);

      Serial.print("🚨 [ALARM TANGKI KRITIS] Air tangki besar: ");
      Serial.print(volumeJerigen);
      Serial.println("% (<= 20%) -> Hanya LED Merah ON, LED Hijau OFF, Buzzer BUNYI!");
    } else {
      // Kondisi Aman (> 20%): Hanya LED Hijau yang menyala & Buzzer mati
      digitalWrite(PIN_LED_MERAH, LOW);
      digitalWrite(PIN_LED_HIJAU, HIGH);
      digitalWrite(PIN_BUZZER, LOW);
    }

    // 3. Logika Otomatis Pompa 1 (Refill Mangkuk)
    // Jika tidak sedang di-override manual dari web, isi otomatis saat mangkuk rendah (<= 30% atau <= 90 ml)
    if (!pump1ManualOverride) {
      if ((persenMangkuk <= 30 || adcMangkuk < 1200) && volumeJerigen > 5) {
        if (!pump1State) {
          pump1State = true;
          digitalWrite(PIN_PUMP1, RELAY_ON);
          Serial.println("ℹ️ Mangkuk rendah (<=30% / <=90 ml): Pompa 1 aktif otomatis mengisi air...");
        }
      } else if (persenMangkuk >= 85 || adcMangkuk >= 2000 || volumeJerigen <= 5) {
        if (pump1State) {
          pump1State = false;
          digitalWrite(PIN_PUMP1, RELAY_OFF);
          Serial.println("ℹ️ Mangkuk sudah aman / Jerigen kosong: Pompa 1 dinonaktifkan.");
        }
      }
    }

    // 4. Kirim Paket Telemetri Periodik
    sendTelemetryNow();
  }
}

// ==========================================
// 11. FUNGSI PENGIRIMAN TELEMETRI KE HIVEMQ
// ==========================================
void sendTelemetryNow() {
  int volumeJerigen = readJerigenPercentage();
  int adcMangkuk = readBowlRawADC();
  int persenMangkuk = readBowlPercentage();
  int mangkukMl = readBowlMl();
  String statusMangkuk = readBowlStatus(adcMangkuk);

  #if ARDUINOJSON_VERSION_MAJOR >= 7
    JsonDocument doc;
  #else
    StaticJsonDocument<256> doc;
  #endif

  doc["volume_jerigen"] = volumeJerigen;
  doc["volume_ml"] = (volumeJerigen * 9262) / 100; // Kapasitas 9.262 ml (9,26 Liter ~ 9,3 L)
  doc["mangkuk_ml"] = mangkukMl;                   // Volume mangkuk dalam mililiter (0 - 576 ml)
  doc["persen_mangkuk"] = persenMangkuk;           // Persen air mangkuk (0 - 100%)
  doc["status_mangkuk"] = statusMangkuk;           // Status teks mangkuk
  doc["adc_mangkuk"] = adcMangkuk;                 // Nilai mentah ADC (0 - 4095)
  doc["pompa"] = pump1State ? "ON" : "OFF";
  doc["pompa1"] = pump1State ? "ON" : "OFF";
  doc["pompa2"] = pump2State ? "ON" : "OFF"; // Status Pompa 2 Air Mancur

  char buffer[256];
  serializeJson(doc, buffer);

  Serial.print("📤 [Publish Telemetri]: ");
  Serial.println(buffer);
  bool pubOk = client.publish(TOPIC_TELEMETRY, buffer);
  if (pubOk) {
    Serial.println("   └─> ✅ [MQTT Berhasil]: Terkirim ke broker HiveMQ!");
  } else {
    Serial.println("   └─> ❌ [MQTT Gagal]: Klien tidak terhubung ke broker! Menghubungkan ulang...");
  }
}
