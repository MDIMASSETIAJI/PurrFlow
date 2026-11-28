/**
 * PurrFlow - Background Bridge: HiveMQ MQTT -> XAMPP MySQL
 * ------------------------------------------------------------------
 * Script ini mendengarkan telemetri ESP32 dari broker HiveMQ dan 
 * secara otomatis menyimpannya ke database MySQL di XAMPP secara real-time.
 * 
 * Cara Menjalankan:
 *   node scripts/bridge_mqtt_xampp.js
 */

const mqtt = require("mqtt");
const http = require("http");

const BROKER_URL = "mqtt://broker.hivemq.com:1883";
const TOPIC_TELEMETRY = "purrflow/petwater/telemetry";
const XAMPP_ENDPOINT = "http://localhost/purrflow_api/simpan_telemetri.php";

console.log("==========================================================");
console.log("🐾 PURRFLOW - MQTT TO XAMPP MYSQL AUTOMATION BRIDGE");
console.log("==========================================================");

const client = mqtt.connect(BROKER_URL, {
  clientId: `Bridge_XAMPP_${Math.random().toString(16).substring(2, 8)}`,
});

client.on("connect", () => {
  console.log(`[OK] Terhubung ke Broker HiveMQ: ${BROKER_URL}`);
  client.subscribe(TOPIC_TELEMETRY, (err) => {
    if (err) {
      console.error("[ERR] Gagal subscribe ke topik telemetri:", err);
    } else {
      console.log(`[OK] Mendengarkan telemetri ESP32 pada topik: ${TOPIC_TELEMETRY}`);
      console.log(`[OK] Target database: ${XAMPP_ENDPOINT}\n`);
    }
  });
});

client.on("message", (topic, message) => {
  if (topic === TOPIC_TELEMETRY) {
    try {
      const payload = JSON.parse(message.toString());
      console.log(`📥 [MQTT Received] -> Jerigen: ${payload.volume_jerigen}%, Mangkuk: ${payload.status_mangkuk} (${payload.persen_mangkuk}%), Pompa: ${payload.pompa1 || payload.pompa}`);

      // Kirim POST HTTP ke API XAMPP
      const postData = JSON.stringify(payload);
      const url = new URL(XAMPP_ENDPOINT);

      const options = {
        hostname: url.hostname,
        port: url.port || 80,
        path: url.pathname,
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Content-Length": Buffer.byteLength(postData),
        },
      };

      const req = http.request(options, (res) => {
        let respData = "";
        res.on("data", (chunk) => { respData += chunk; });
        res.on("end", () => {
          if (res.statusCode === 200) {
            console.log("   └─> 💾 [MySQL XAMPP]: Berhasil tersimpan ke tabel `telemetry_logs`!");
          } else {
            console.warn(`   └─> ⚠️ [XAMPP Response]: HTTP ${res.statusCode} - ${respData}`);
          }
        });
      });

      req.on("error", (err) => {
        console.error("   └─> ❌ [Koneksi Gagal]: Pastikan Apache & MySQL di XAMPP Control Panel sudah START.");
      });

      req.write(postData);
      req.end();
    } catch (e) {
      console.warn("[WARN] Payload non-JSON diterima:", message.toString());
    }
  }
});

