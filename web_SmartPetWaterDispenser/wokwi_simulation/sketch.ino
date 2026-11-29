/*
  ============================================================
  PurrFlow - Smart Pet Water Dispenser
  Wokwi Simulation Firmware ESP32
  ============================================================
  Pinout Sesuai Hardware Fisik:
  - Relay Pompa Refill : GPIO 27 (Active-LOW: LOW=ON, HIGH=OFF)
  - Ultrasonic SRF05   : Trig=GPIO 21, Echo=GPIO 18
  - Water Level Mangkuk: GPIO 34 (Potensiometer)
  - LED Hijau (Online) : GPIO 22
  - LED Merah (Kritis) : GPIO 23
  - Buzzer Alarm       : GPIO 25
  
  WiFi Wokwi: "Wokwi-GUEST"
  Broker MQTT: broker.hivemq.com (Port 1883)
*/

#include <WiFi.h>
#include <PubSubClient.h>
#include <ArduinoJson.h>

// ==========================================
// 1. KONFIGURASI WIFI WOKWI & MQTT BROKER
// ==========================================
const char* ssid = "Wokwi-GUEST";
const char* password = "";

const char* mqtt_server = "broker.hivemq.com";
const int mqtt_port = 1883;

// Topik MQTT (Sinkron dengan Web Dashboard PurrFlow)
const char* TOPIC_TELEMETRY = "purrflow/petwater/telemetry";
const char* TOPIC_CONTROL_PUMP1 = "purrflow/petwater/control/pump1";
const char* TOPIC_CONTROL_PUMP2 = "purrflow/petwater/control/pump2";
const char* TOPIC_CONTROL_BUZZER = "purrflow/petwater/control/buzzer";

// ==========================================
// 2. PIN HARDWARE (SESUAI PIN FISIK TERBARU)
// ==========================================
const int PIN_PUMP = 27;     // Relay Pompa 1 Refill (IN1 GPIO 27)
const int PIN_PUMP1 = PIN_PUMP;
const int PIN_PUMP2 = 26;    // Relay Pompa 2 Air Mancur (IN2 GPIO 26)
const int PIN_TRIG = 21;     // Trigger Ultrasonic SRF05 (GPIO 21)
const int PIN_ECHO = 18;     // Echo Ultrasonic SRF05 (GPIO 18)
const int PIN_POT_BOWL = 34; // Potensiometer (Simulasi Air Mangkuk GPIO 34)
const int LED_GREEN = 22;    // LED Hijau (Status Online GPIO 22)
const int LED_RED = 23;      // LED Merah (Peringatan Air Kritis <=20% GPIO 23)
const int PIN_BUZZER = 25;   // Buzzer Alarm (GPIO 25)

// Logika Relay Active-LOW (5V Optocoupler)
#define RELAY_ON  LOW
#define RELAY_OFF HIGH

// ==========================================
// 3. VARIABEL STATE
// ==========================================
WiFiClient espClient;
PubSubClient client(espClient);

unsigned long lastTelemetryTime = 0;
const long telemetryInterval = 1500; // Kirim telemetri tiap 1.5 detik (Real-time & responsif)

bool pump1ManualOverride = false;
bool pump1State = false; // false = STANDBY/OFF, true = ON
bool pump2State = true;  // Status Pompa 2 Air Mancur (Default: SELALU ON)

// Forward declaration
void sendTelemetryNow();

// ==========================================
// 4. KONEKSI WIFI
// ==========================================
void setup_wifi() {
  delay(10);
  Serial.println();
  Serial.print("Menghubungkan ke WiFi Wokwi-GUEST...");

  WiFi.mode(WIFI_STA);
  WiFi.begin(ssid, password);

  int attempts = 0;
  while (WiFi.status() != WL_CONNECTED && attempts < 30) {
    delay(500);
    Serial.print(".");
    attempts++;
  }

  if (WiFi.status() == WL_CONNECTED) {
    Serial.println("\n[WiFi] Berhasil Terhubung ke Wokwi-GUEST!");
    Serial.print("[WiFi] IP Address: ");
    Serial.println(WiFi.localIP());
  } else {
    Serial.println("\n[WiFi] Gagal terhubung ke WiFi.");
    digitalWrite(LED_GREEN, LOW);
  }
}

// ==========================================
// 5. CALLBACK MQTT (MENERIMA DARI WEB)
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

  // Perintah Kontrol Pompa Refill
  if (String(topic) == TOPIC_CONTROL_PUMP1) {
    pump1ManualOverride = true;
    if (message == "ON") {
      pump1State = true;
      digitalWrite(PIN_PUMP, RELAY_ON);
      Serial.println("⚡ [RELAY GPIO 27] Pompa Refill DINYALAKAN (Motor Berputar)!");
    } else if (message == "OFF") {
      pump1State = false;
      digitalWrite(PIN_PUMP, RELAY_OFF);
      Serial.println("🛑 [RELAY GPIO 27] Pompa Refill DIMATIKAN!");
    }
    sendTelemetryNow();
  }

  // Perintah Kontrol Pompa 2 (Air Mancur) - Manual Web
  if (String(topic) == TOPIC_CONTROL_PUMP2) {
    if (message == "ON") {
      pump2State = true;
      digitalWrite(PIN_PUMP2, RELAY_ON);
      Serial.println("⛲ [RELAY GPIO 26] Pompa 2 Air Mancur DINYALAKAN (ON)!");
    } else if (message == "OFF") {
      pump2State = false;
      digitalWrite(PIN_PUMP2, RELAY_OFF);
      Serial.println("🛑 [RELAY GPIO 26] Pompa 2 Air Mancur DIMATIKAN (OFF) lewat Web!");
    }
    sendTelemetryNow();
  }

  // Perintah Uji Buzzer Beep
  if (String(topic) == TOPIC_CONTROL_BUZZER) {
    Serial.println("🔊 Uji coba buzzer dipicu dari Web! (GPIO 25)");
    digitalWrite(PIN_BUZZER, HIGH);
    delay(300);
    digitalWrite(PIN_BUZZER, LOW);
  }
}

// ==========================================
// 6. KONEKSI BROKER MQTT
// ==========================================
unsigned long lastReconnectAttempt = 0;

void reconnect() {
  if (client.connected()) return;

  unsigned long now = millis();
  if (now - lastReconnectAttempt < 3000) return;
  lastReconnectAttempt = now;

  Serial.print("[MQTT] Menghubungkan ke broker HiveMQ...");
  String clientId = "PurrFlow_Wokwi_" + String(random(0xffff), HEX);

  if (client.connect(clientId.c_str())) {
    Serial.println(" Terhubung!");
    client.subscribe(TOPIC_CONTROL_PUMP1);
    client.subscribe(TOPIC_CONTROL_PUMP2);
    client.subscribe(TOPIC_CONTROL_BUZZER);
    Serial.println("[MQTT] Siap menerima kontrol pompa 1, pompa 2 & buzzer dari Web.");
  } else {
    Serial.print(" Gagal, rc=");
    Serial.print(client.state());
    Serial.println(" (Akan mencoba lagi...)");
  }
}

// ==========================================
// 7. PEMBACAAN SENSOR WADAH BESAR 9.3 L (SRF05: GPIO 21 & 18)
// ==========================================
int readJerigenPercentage() {
  digitalWrite(PIN_TRIG, LOW);
  delayMicroseconds(2);
  digitalWrite(PIN_TRIG, HIGH);
  delayMicroseconds(10);
  digitalWrite(PIN_TRIG, LOW);

  long duration = pulseIn(PIN_ECHO, HIGH, 25000);
  if (duration == 0) return 0; // Tidak ada data palsu

  float distanceCm = (duration * 0.0343) / 2.0;

  // Kalibrasi Wadah 9,26 L (Tinggi 22 cm):
  // ≤ 3 cm = 100%, ≥ 22 cm = 0%
  int pct = 0;
  if (distanceCm <= 3.0) {
    pct = 100;
  } else if (distanceCm >= 22.0) {
    pct = 0;
  } else {
    pct = map((int)distanceCm, 22, 3, 0, 100);
  }
  return constrain(pct, 0, 100);
}

// ==========================================
// 8. PEMBACAAN SENSOR AIR MANGKUK (POTENSIOMETER GPIO 34)
// Wadah Mangkuk: Panjang = 16 cm, Lebar = 8 cm, Tinggi = 4.5 cm
// Volume Maksimal = 16 x 8 x 4.5 = 576 cm³ = 576 ml
// ==========================================
const int BOWL_CAPACITY_ML = 576;

const bool SENSOR_BOWL_INVERTED = false;
const int ADC_BOWL_DRY = 350;    // Di bawah 350 murni dianggap KERING (0%)
const int ADC_BOWL_FULL = 2800;  // Nilai saat mangkuk terisi air 576 ml (100%)

int readBowlRawADC() {
  long total = 0;
  for (int i = 0; i < 8; i++) {
    total += analogRead(PIN_POT_BOWL);
    delay(2);
  }
  return (int)(total / 8);
}

int readBowlPercentage() {
  int sensorVal = readBowlRawADC();
  if (SENSOR_BOWL_INVERTED) {
    if (sensorVal >= ADC_BOWL_FULL) return 0;
    int pct = map(sensorVal, ADC_BOWL_FULL, ADC_BOWL_DRY, 0, 100);
    return constrain(pct, 0, 100);
  } else {
    if (sensorVal <= ADC_BOWL_DRY) return 0;
    int pct = map(sensorVal, ADC_BOWL_DRY, ADC_BOWL_FULL, 0, 100);
    return constrain(pct, 0, 100);
  }
}

int readBowlMl() {
  int pct = readBowlPercentage();
  return (pct * BOWL_CAPACITY_ML) / 100;
}

String readBowlStatus(int sensorVal) {
  int pct = readBowlPercentage();
  if (pct == 0) return "Kering (Tidak ada air)";
  if (pct <= 30) return "Air Rendah";
  if (pct <= 80) return "Air Sedang";
  return "Air Penuh";
}

// ==========================================
// 9. SETUP AWAL
// ==========================================
void setup() {
  Serial.begin(115200);
  delay(100);

  // Konfigurasi resolusi ADC ESP32 12-bit & Attenuasi penuh (0 - 3.3V)
  analogReadResolution(12);
  analogSetPinAttenuation(PIN_POT_BOWL, ADC_11db);

  Serial.println("\n==============================================");
  Serial.println("🐾 PurrFlow - Wokwi Simulation ESP32");
  Serial.println("==============================================");

  digitalWrite(PIN_PUMP1, RELAY_OFF); // Pasang HIGH agar relay pompa 1 mati saat boot
  pinMode(PIN_PUMP1, OUTPUT);

  // Pompa 2 (Air Mancur) default SELALU ON
  digitalWrite(PIN_PUMP2, RELAY_ON);
  pinMode(PIN_PUMP2, OUTPUT);
  pump2State = true;

  pinMode(PIN_TRIG, OUTPUT);
  pinMode(PIN_ECHO, INPUT);
  pinMode(PIN_POT_BOWL, INPUT);
  pinMode(LED_GREEN, OUTPUT);
  pinMode(LED_RED, OUTPUT);
  pinMode(PIN_BUZZER, OUTPUT);

  digitalWrite(PIN_PUMP, RELAY_OFF);
  digitalWrite(LED_GREEN, LOW);
  digitalWrite(LED_RED, LOW);
  digitalWrite(PIN_BUZZER, LOW);

  setup_wifi();
  client.setServer(mqtt_server, mqtt_port);
  client.setCallback(callback);
  client.setBufferSize(512); // PENTING: default PubSubClient hanya 128 byte
  client.setKeepAlive(15);
}

// ==========================================
// 10. LOOP UTAMA
// ==========================================
void loop() {
  if (WiFi.status() != WL_CONNECTED) {
    digitalWrite(LED_GREEN, LOW);
    setup_wifi();
  }

  if (!client.connected()) {
    reconnect();
  }
  client.loop();

  // Pengiriman Telemetri Tiap 3 Detik
  unsigned long now = millis();
  if (now - lastTelemetryTime > telemetryInterval) {
    lastTelemetryTime = now;

    int volumeJerigen = readJerigenPercentage();
    int persenMangkuk = readBowlPercentage();
    String statusMangkuk = readBowlStatus(persenMangkuk);

    // Kontrol Indikator Status Air Tangki Besar & Buzzer Alarm
    if (volumeJerigen <= 20) {
      // Kondisi Kritis (<= 20%): Hanya LED Merah menyala & Buzzer berbunyi
      digitalWrite(LED_RED, HIGH);
      digitalWrite(LED_GREEN, LOW);
      digitalWrite(PIN_BUZZER, HIGH);

      Serial.print("🚨 [ALARM TANGKI KRITIS] Air tangki besar: ");
      Serial.print(volumeJerigen);
      Serial.println("% (<= 20%) -> Hanya LED Merah ON, LED Hijau OFF, Buzzer BUNYI!");
    } else {
      // Kondisi Aman (> 20%): Hanya LED Hijau menyala & Buzzer mati
      digitalWrite(LED_RED, LOW);
      digitalWrite(LED_GREEN, HIGH);
      digitalWrite(PIN_BUZZER, LOW);
    }

    // Otomasi Pompa Refill
    if (!pump1ManualOverride) {
      if (persenMangkuk <= 30 && volumeJerigen > 5) {
        if (!pump1State) {
          pump1State = true;
          digitalWrite(PIN_PUMP, RELAY_ON);
          Serial.println("ℹ️ [AUTO] Mangkuk rendah (<=30%): Pompa Refill ON");
        }
      } else if (persenMangkuk >= 85 || volumeJerigen <= 5) {
        if (pump1State) {
          pump1State = false;
          digitalWrite(PIN_PUMP, RELAY_OFF);
          Serial.println("ℹ️ [AUTO] Mangkuk penuh / Wadah kosong: Pompa Refill OFF");
        }
      }
    }

    sendTelemetryNow();
  }
}

// ==========================================
// 11. PENGIRIMAN TELEMETRI KE HIVEMQ
// ==========================================
void sendTelemetryNow() {
  int volumeJerigen = readJerigenPercentage();
  int rawBowl = analogRead(PIN_POT_BOWL);
  int persenMangkuk = readBowlPercentage();
  int mangkukMl = readBowlMl();
  String statusMangkuk = readBowlStatus(rawBowl);

  #if ARDUINOJSON_VERSION_MAJOR >= 7
    JsonDocument doc;
  #else
    StaticJsonDocument<256> doc;
  #endif

  doc["volume_jerigen"] = volumeJerigen;
  doc["volume_ml"] = (volumeJerigen * 9262) / 100; // Kapasitas Wadah 9,26 L (9.262 ml)
  doc["mangkuk_ml"] = mangkukMl;                   // Volume mangkuk dalam mililiter (0 - 576 ml)
  doc["persen_mangkuk"] = persenMangkuk;           // Persentase air mangkuk (0 - 100%)
  doc["status_mangkuk"] = statusMangkuk;           // Status teks mangkuk
  doc["adc_mangkuk"] = rawBowl;                    // ADC mentah
  doc["pompa"] = pump1State ? "ON" : "OFF";
  doc["pompa1"] = pump1State ? "ON" : "OFF";
  doc["pompa2"] = pump2State ? "ON" : "OFF";

  char buffer[256];
  serializeJson(doc, buffer);

  Serial.print("📤 [Publish MQTT]: ");
  Serial.println(buffer);
  client.publish(TOPIC_TELEMETRY, buffer);
}
