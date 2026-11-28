import { WaterLog, DailyWaterStat, TelemetryData } from "@/types/iot";
import { generateSeedDailyStats, generateSeedWaterLogs, getSeedTelemetry } from "@/lib/seedData";

export const isSupabaseConfigured = true; // Kompatibilitas UI: SQLite internal aktif
export const isDatabaseReady = true;

/**
 * Mengambil log konsumsi air terbaru murni dari database lokal SQLite (tabel `water_logs`)
 */
export async function getWaterLogs(limit = 10): Promise<{ data: WaterLog[]; isMock: boolean }> {
  try {
    const res = await fetch("/api/water-logs", { cache: "no-store" });
    if (res.ok) {
      const json = await res.json();
      if (Array.isArray(json.logs)) {
        return { data: json.logs.slice(0, limit), isMock: false };
      }
    }
  } catch (err) {
    console.error("Gagal mengambil log dari /api/water-logs:", err);
  }
  return { data: generateSeedWaterLogs().slice(0, limit), isMock: true };
}

/**
 * Mengambil data agregat harian murni dari database lokal SQLite (7 hari terakhir)
 */
export async function getDailyConsumption(): Promise<{ stats: DailyWaterStat[]; isMock: boolean }> {
  try {
    const res = await fetch("/api/water-logs", { cache: "no-store" });
    if (res.ok) {
      const json = await res.json();
      if (Array.isArray(json.stats) && json.stats.length > 0) {
        return { stats: json.stats, isMock: false };
      }
    }
  } catch (err) {
    console.error("Gagal mengambil statistik dari /api/water-logs:", err);
  }
  return { stats: generateSeedDailyStats(), isMock: true };
}

/**
 * Memasukkan log konsumsi minum baru ke database SQLite
 */
export async function logWaterConsumption(konsumsi_ml: number, keterangan = "Kucing Minum") {
  try {
    const res = await fetch("/api/water-logs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ konsumsi_ml, keterangan, cat_status: "Selesai Minum" }),
    });
    if (res.ok) {
      const json = await res.json();
      return { success: true, data: json };
    }
  } catch (err) {
    console.error("Gagal menyimpan log minum ke SQLite:", err);
  }
  return { success: false, message: "Gagal menyimpan ke SQLite" };
}

/**
 * Helper realtime CDC (kompatibilitas backward)
 */
export function subscribeToWaterLogs(onNewLog: (newLog: WaterLog) => void) {
  // Dalam mode SQLite, data disinkronkan otomatis melalui polling interval periodik
  return () => {};
}

/**
 * Mengambil record telemetri sensor terakhir dari database SQLite
 */
export async function getLastTelemetryFromDb(): Promise<TelemetryData | null> {
  try {
    const res = await fetch("/api/telemetry", { cache: "no-store" });
    if (res.ok) {
      const json = await res.json();
      if (json && json.data) {
        return json.data as TelemetryData;
      }
    }
  } catch (err) {
    console.error("Gagal mengambil telemetri dari SQLite:", err);
  }
  return getSeedTelemetry();
}
