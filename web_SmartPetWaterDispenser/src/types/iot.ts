export interface TelemetryData {
  volume_jerigen: number; // Persentase (0 - 100%)
  volume_ml?: number; // Estimasi dalam mililiter (0 - 9262 ml)
  status_mangkuk: "PENUH" | "NORMAL" | "RENDAH" | "KOSONG" | "AMAN" | "KERING" | string;
  persen_mangkuk?: number; // Persentase air mangkuk (0 - 100%)
  mangkuk_ml?: number; // Volume air mangkuk dalam mililiter (0 - 300 ml)
  pompa1_status: "ON" | "OFF" | boolean; // Status Pompa Refill
  pompa2_status?: "ON" | "OFF" | boolean; // Opsional
  last_updated?: string;
}

export interface WaterLog {
  id: number | string;
  waktu: string; // Timestamp ISO string
  konsumsi_ml: number;
  cat_status?: string;
  keterangan?: string;
}

export interface DailyWaterStat {
  hari: string;
  tanggal: string;
  konsumsi_ml: number;
}

export type MqttConnectionStatus = "CONNECTING" | "CONNECTED" | "DISCONNECTED" | "ERROR";

