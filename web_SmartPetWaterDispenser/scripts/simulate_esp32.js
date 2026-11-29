/**
 * Standalone Node.js ESP32 Hardware Simulator
 * -------------------------------------------------------------
 * Script ini bertindak sebagai mikrokontroler ESP32 virtual.
 * - Berjalan di terminal Anda
 * - Terhubung ke broker HiveMQ (broker.hivemq.com)
 * - Menerima perintah kontrol dari Web Dashboard (Topik: cx/petwater/control/pump1)
 * - Mengirim telemetri berkala (Topik: cx/petwater/telemetry)
 * - Mengirim event minum berkala (bisa langsung insert ke Supabase jika diset)
 * 
 * Cara Menjalankan:
 *   node scripts/simulate_esp32.js
 */

const mqtt = require("mqtt");

const BROKER_URL = "mqtt://broker.hivemq.com:1883";
const TELEMETRY_TOPIC = "purrflow/petwater/telemetry";
const PUMP1_CONTROL_TOPIC = "purrflow/petwater/control/pump1";
const PUMP2_CONTROL_TOPIC = "purrflow/petwater/control/pump2";

console.log("==================================================");
console.log("🐾 PURRFLOW SMART PET WATER DISPENSER - ESP32 SIMULATOR");
console.log("==================================================");
console.log(`Menghubungkan ke broker: ${BROKER_URL}...`);

const clientId = `ESP32_SIM_${Math.random().toString(16).substring(2, 8)}`;
const client = mqtt.connect(BROKER_URL, { clientId });

// State ESP32
let volumeJerigen = 85; // %
let statusMangkuk = "AMAN";
let persenMangkuk = 85;
let pompa1 = "OFF"; // Refill pump (Manual/Auto)

client.on("connect", () => {
  console.log(`[OK] Terhubung ke HiveMQ Broker sebagai ${clientId}`);
  console.log(`[SUB] Mendengarkan perintah web pada: ${PUMP1_CONTROL_TOPIC}`);

  client.subscribe(PUMP1_CONTROL_TOPIC, (err) => {
    if (err) {
      console.error("[ERR] Gagal subscribe ke topik kontrol:", err);
    } else {
      console.log(`[OK] Siap menerima kontrol switch Pompa Refill dari Dashboard!\n`);
    }
  });

  // Kirim paket telemetri awal
  broadcastTelemetry();
});

// Listener perintah dari Web Dashboard
client.on("message", (topic, message) => {
  const msgStr = message.toString().trim();
  console.log(`\n📥 [PERINTAH DITERIMA DARI WEB] [${topic}]: "${msgStr}"`);

  if (topic === PUMP1_CONTROL_TOPIC) {
    if (msgStr === "ON") {
      pompa1 = "ON";
      console.log("⚡ [HARDWARE] Relay Pompa Refill diaktifkan!");
    } else if (msgStr === "OFF") {
      pompa1 = "OFF";
      console.log("🛑 [HARDWARE] Relay Pompa Refill dimatikan!");
    }
    broadcastTelemetry();
  }
});

// Fungsi broadcast telemetri periodik
function broadcastTelemetry() {
  const payload = {
    volume_jerigen: volumeJerigen,
    volume_ml: Math.round((volumeJerigen / 100) * 9262), // Kapasitas wadah persegi 9.262 ml (9,26 L ~ 9,3 L)
    status_mangkuk: statusMangkuk,
    persen_mangkuk: persenMangkuk,
    mangkuk_ml: Math.round((persenMangkuk / 100) * 576), // Kapasitas mangkuk 576 ml (16 x 8 x 4,5 cm)
    pompa: pompa1,
    pompa1: pompa1,
    timestamp: new Date().toLocaleTimeString("id-ID"),
    device_id: clientId,
  };

  const jsonStr = JSON.stringify(payload);
  client.publish(TELEMETRY_TOPIC, jsonStr);
  console.log(`📤 [TELEMETRI TERKIRIM] -> ${TELEMETRY_TOPIC}: Jerigen: ${volumeJerigen}%, Mangkuk: ${statusMangkuk} (${persenMangkuk}%), Pompa: ${pompa1}`);
}

// Interval kirim telemetri setiap 4 detik
setInterval(() => {
  if (client.connected) {
    broadcastTelemetry();
  }
}, 4000);

// Simulasi siklus air & kucing minum setiap 20 detik
setInterval(() => {
  if (!client.connected) return;

  console.log("\n🐱 [SIMULASI EVENT] Kucing datang minum dari mangkuk...");
  statusMangkuk = "RENDAH";
  persenMangkuk = 20;
  pompa1 = "ON"; // Pompa 1 otomatis mengisi
  volumeJerigen = Math.max(5, volumeJerigen - 2); // Kurangi air jerigen
  broadcastTelemetry();

  // Setelah 3 detik mangkuk terisi kembali penuh
  setTimeout(() => {
    statusMangkuk = "AMAN";
    persenMangkuk = 90;
    pompa1 = "OFF";
    console.log("💧 [SIMULASI EVENT] Mangkuk terisi penuh kembali. Pompa 1 standby.\n");
    broadcastTelemetry();
  }, 3500);

}, 20000);

client.on("error", (err) => {
  console.error("[MQTT ERROR]:", err.message);
});

