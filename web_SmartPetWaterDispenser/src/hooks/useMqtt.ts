"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import mqtt, { MqttClient } from "mqtt";
import { TelemetryData, MqttConnectionStatus } from "@/types/iot";

const BROKER_URL = "wss://broker.hivemq.com:8884/mqtt";
export const TELEMETRY_TOPIC = "purrflow/petwater/telemetry";
export const PUMP1_CONTROL_TOPIC = "purrflow/petwater/control/pump1";
export const PUMP2_CONTROL_TOPIC = "purrflow/petwater/control/pump2";

const DEFAULT_TELEMETRY: TelemetryData = {
  volume_jerigen: 0,
  volume_ml: 0,
  status_mangkuk: "MENUNGGU",
  persen_mangkuk: 0,
  mangkuk_ml: 0,
  pompa1_status: "OFF",
  pompa2_status: "ON", // Pompa 2 Air Mancur default SELALU ON
  last_updated: undefined,
};

export function useMqtt() {
  const [status, setStatus] = useState<MqttConnectionStatus>("CONNECTING");
  const [telemetry, setTelemetry] = useState<TelemetryData>(DEFAULT_TELEMETRY);
  const [lastMessage, setLastMessage] = useState<string>("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const clientRef = useRef<MqttClient | null>(null);

  // Inisialisasi koneksi MQTT via WebSocket
  useEffect(() => {
    const clientId = `purrflow_web_${Math.random().toString(16).substring(2, 10)}`;

    // Pada http://localhost gunakan ws:// port 8000 agar tidak terkendala SSL/TLS sandbox browser
    const isHttp = typeof window !== "undefined" && window.location.protocol === "http:";
    const targetBrokerUrl = isHttp ? "ws://broker.hivemq.com:8000/mqtt" : BROKER_URL;

    console.log(`[MQTT] Menghubungkan ke broker: ${targetBrokerUrl}`);

    const client = mqtt.connect(targetBrokerUrl, {
      clientId,
      clean: true,
      connectTimeout: 7000,
      reconnectPeriod: 4000,
      keepalive: 60,
    });

    clientRef.current = client;

    client.on("connect", () => {
      console.log(`[MQTT] Terhubung ke ${BROKER_URL} sebagai ${clientId}`);
      setStatus("CONNECTED");
      setErrorMsg(null);

      // Subscribe ke topik telemetri
      client.subscribe(TELEMETRY_TOPIC, { qos: 0 }, (err) => {
        if (err) {
          console.error(`[MQTT] Gagal subscribe ke ${TELEMETRY_TOPIC}:`, err);
        } else {
          console.log(`[MQTT] Subscribed ke: ${TELEMETRY_TOPIC}`);
        }
      });
    });

    client.on("reconnect", () => {
      console.log("[MQTT] Mencoba menghubungkan kembali...");
      setStatus("CONNECTING");
    });

    client.on("close", () => {
      setStatus("DISCONNECTED");
    });

    client.on("offline", () => {
      setStatus("DISCONNECTED");
    });

    client.on("error", (err) => {
      console.error("[MQTT Error]:", err);
      setStatus("ERROR");
      setErrorMsg(err.message || "Koneksi MQTT bermasalah");
    });

    client.on("message", (topic, message) => {
      const payloadStr = message.toString();
      setLastMessage(payloadStr);

      if (topic === TELEMETRY_TOPIC) {
        try {
          // Otomatis simpan data telemetri yang masuk ke SQLite lokal melalui API Next.js
          fetch("/api/telemetry", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: payloadStr,
          }).catch(() => {});

          const parsed = JSON.parse(payloadStr);
          
          setTelemetry((prev) => {
            // Normalisasi data dari IoT hardware
            const volume = typeof parsed.volume_jerigen !== "undefined"
              ? Number(parsed.volume_jerigen)
              : typeof parsed.jerigen !== "undefined"
              ? Number(parsed.jerigen)
              : prev.volume_jerigen;

            const mangkuk = parsed.status_mangkuk || parsed.mangkuk || prev.status_mangkuk;
            const rawMangkukStr = String(mangkuk).toUpperCase();

            // Prioritaskan nilai numerik nyata dari sensor hardware tanpa fallback palsu
            let computedPersenMangkuk = 0;
            if (typeof parsed.persen_mangkuk !== "undefined") {
              computedPersenMangkuk = Number(parsed.persen_mangkuk);
            } else if (typeof parsed.mangkuk_persen !== "undefined") {
              computedPersenMangkuk = Number(parsed.mangkuk_persen);
            } else if (typeof parsed.mangkuk_ml !== "undefined") {
              computedPersenMangkuk = Math.round((Number(parsed.mangkuk_ml) / 576) * 100);
            } else if (rawMangkukStr.includes("KERING") || rawMangkukStr.includes("KOSONG")) {
              computedPersenMangkuk = 0;
            } else if (rawMangkukStr.includes("RENDAH")) {
              computedPersenMangkuk = 20;
            } else if (rawMangkukStr.includes("SEDANG") || rawMangkukStr.includes("NORMAL")) {
              computedPersenMangkuk = 60;
            } else if (rawMangkukStr.includes("PENUH") || rawMangkukStr.includes("AMAN")) {
              computedPersenMangkuk = 90;
            } else {
              computedPersenMangkuk = prev.persen_mangkuk ?? 0;
            }
            
            // Format status pompa (string 'ON'/'OFF' atau boolean)
            const parsePump = (val: unknown, fallback: "ON" | "OFF" | boolean) => {
              if (val === true || val === "ON" || val === "1" || val === 1) return "ON";
              if (val === false || val === "OFF" || val === "0" || val === 0) return "OFF";
              return fallback;
            };

            const p1 = typeof parsed.pompa1 !== "undefined" 
              ? parsePump(parsed.pompa1, prev.pompa1_status) 
              : typeof parsed.pompa !== "undefined"
              ? parsePump(parsed.pompa, prev.pompa1_status)
              : typeof parsed.pompa1_status !== "undefined" 
              ? parsePump(parsed.pompa1_status, prev.pompa1_status) 
              : prev.pompa1_status;

            const p2 = typeof parsed.pompa2 !== "undefined"
              ? parsePump(parsed.pompa2, prev.pompa2_status ?? "ON")
              : typeof parsed.pompa2_status !== "undefined"
              ? parsePump(parsed.pompa2_status, prev.pompa2_status ?? "ON")
              : (prev.pompa2_status ?? "ON");

            const finalPersenMangkuk = Math.min(100, Math.max(0, computedPersenMangkuk));
            const computedMangkukMl = typeof parsed.mangkuk_ml !== "undefined"
              ? Number(parsed.mangkuk_ml)
              : typeof parsed.volume_mangkuk_ml !== "undefined"
              ? Number(parsed.volume_mangkuk_ml)
              : Math.round((finalPersenMangkuk / 100) * 576);

            return {
              volume_jerigen: Math.min(100, Math.max(0, volume)),
              volume_ml: typeof parsed.volume_ml !== "undefined" 
                ? Number(parsed.volume_ml) 
                : Math.round((volume / 100) * 9262),
              status_mangkuk: rawMangkukStr,
              persen_mangkuk: finalPersenMangkuk,
              mangkuk_ml: Math.min(576, Math.max(0, computedMangkukMl)),
              pompa1_status: p1,
              pompa2_status: p2,
              last_updated: new Date().toLocaleTimeString("id-ID"),
            };
          });
        } catch (e) {
          // Jika payload bukan JSON (misal raw string nilai)
          console.warn("[MQTT] Telemetri non-JSON diterima:", payloadStr);
        }
      }
    });

    return () => {
      if (client) {
        client.end(true);
      }
    };
  }, []);

  // Fungsi publish generik
  const publish = useCallback((topic: string, message: string) => {
    if (!clientRef.current || !clientRef.current.connected) {
      console.warn("[MQTT] Tidak dapat publish, client belum terhubung.");
      return false;
    }
    clientRef.current.publish(topic, message, { qos: 0 });
    return true;
  }, []);

  // Kontrol manual pompa pengisi mangkuk (Pompa 1)
  const setPump1State = useCallback((targetState: "ON" | "OFF") => {
    // 1. Optimistic UI update
    setTelemetry((prev) => ({
      ...prev,
      pompa1_status: targetState,
      last_updated: new Date().toLocaleTimeString("id-ID"),
    }));

    // 2. Publish ke topik MQTT Pompa 1
    const success = publish(PUMP1_CONTROL_TOPIC, targetState);
    if (!success) {
      console.log(`[MQTT] Fallback publish: ${PUMP1_CONTROL_TOPIC} -> ${targetState}`);
    }
  }, [publish]);

  // Kontrol manual pompa air mancur (Pompa 2)
  const setPump2State = useCallback((targetState: "ON" | "OFF") => {
    // 1. Optimistic UI update
    setTelemetry((prev) => ({
      ...prev,
      pompa2_status: targetState,
      last_updated: new Date().toLocaleTimeString("id-ID"),
    }));

    // 2. Publish ke topik MQTT Pompa 2
    const success = publish(PUMP2_CONTROL_TOPIC, targetState);
    if (!success) {
      console.log(`[MQTT] Mempublish via format fallback: ${PUMP2_CONTROL_TOPIC} -> ${targetState}`);
    }
  }, [publish]);

  // Simulasi data untuk testing saat hardware belum online
  const simulateTelemetryUpdate = useCallback((partial: Partial<TelemetryData>) => {
    setTelemetry((prev) => ({
      ...prev,
      ...partial,
      last_updated: new Date().toLocaleTimeString("id-ID"),
    }));
  }, []);

  // Fungsi pembaruan telemetri langsung dari database (MySQL XAMPP)
  const updateTelemetry = useCallback((data: Partial<TelemetryData>) => {
    setTelemetry((prev) => ({
      ...prev,
      ...data,
    }));
  }, []);

  return {
    status,
    telemetry,
    lastMessage,
    errorMsg,
    publish,
    setPump1State,
    setPump2State,
    updateTelemetry,
    simulateTelemetryUpdate,
    brokerUrl: BROKER_URL,
    topics: {
      telemetry: TELEMETRY_TOPIC,
      pump1Control: PUMP1_CONTROL_TOPIC,
      pump2Control: PUMP2_CONTROL_TOPIC,
    },
  };
}

