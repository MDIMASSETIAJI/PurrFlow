import Database from "better-sqlite3";
import path from "path";
import fs from "fs";
import { WaterLog, DailyWaterStat, TelemetryData } from "@/types/iot";
import { generateSeedWaterLogs, generateSeedDailyStats } from "./seedData";

const dbDir = path.join(process.cwd(), "data");
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

const dbPath = path.join(dbDir, "purrflow.db");

// Singleton connection agar koneksi SQLite konsisten
declare global {
  var _purrflowDb: Database.Database | undefined;
  var _purrflowDbInitialized: boolean | undefined;
}

function getDatabase(): Database.Database {
  if (!global._purrflowDb) {
    const db = new Database(dbPath, { timeout: 10000 });
    try {
      db.pragma("journal_mode = WAL");
      db.pragma("busy_timeout = 10000");
    } catch {
      // Abaikan jika pragma sedang sibuk
    }

    if (!global._purrflowDbInitialized) {
      initSchema(db);
      global._purrflowDbInitialized = true;
    }
    global._purrflowDb = db;
  }
  return global._purrflowDb;
}

function initSchema(db: Database.Database) {
  try {
    // 1. Tabel riwayat telemetri (Level Jerigen, Mangkuk, Pompa 1, Pompa 2)
    db.exec(`
      CREATE TABLE IF NOT EXISTS telemetry_history (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        volume_jerigen INTEGER DEFAULT 0,
        volume_ml INTEGER DEFAULT 0,
        mangkuk_ml INTEGER DEFAULT 0,
        persen_mangkuk INTEGER DEFAULT 0,
        status_mangkuk TEXT DEFAULT 'NORMAL',
        pompa1 TEXT DEFAULT 'OFF',
        pompa2 TEXT DEFAULT 'ON',
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS water_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        waktu TEXT NOT NULL,
        konsumsi_ml INTEGER NOT NULL,
        keterangan TEXT,
        cat_status TEXT
      );
    `);

    // 2. Inisialisasi awal log minum kucing jika tabel masih kosong
    const countRow = db.prepare("SELECT COUNT(*) as count FROM water_logs").get() as { count: number };
    if (countRow && countRow.count === 0) {
      const seedLogs = generateSeedWaterLogs();
      const insert = db.prepare(
        "INSERT INTO water_logs (waktu, konsumsi_ml, keterangan, cat_status) VALUES (?, ?, ?, ?)"
      );
      const insertMany = db.transaction((logs: WaterLog[]) => {
        for (const log of logs) {
          insert.run(log.waktu, log.konsumsi_ml, log.keterangan || "Kucing Minum", log.cat_status || "Selesai Minum");
        }
      });
      insertMany(seedLogs);
    }
  } catch (err) {
    console.warn("Notice saat inisialisasi schema SQLite:", err);
  }
}

/**
 * Menyimpan data telemetri live dari ESP32 ke SQLite
 */
export function saveTelemetry(telemetry: Partial<TelemetryData>) {
  try {
    const db = getDatabase();
    const stmt = db.prepare(`
      INSERT INTO telemetry_history 
      (volume_jerigen, volume_ml, mangkuk_ml, persen_mangkuk, status_mangkuk, pompa1, pompa2, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const p1 = String(telemetry.pompa1_status || "OFF");
    const p2 = String(telemetry.pompa2_status || "ON");

    stmt.run(
      telemetry.volume_jerigen ?? 0,
      telemetry.volume_ml ?? 0,
      telemetry.mangkuk_ml ?? 0,
      telemetry.persen_mangkuk ?? 0,
      telemetry.status_mangkuk ?? "NORMAL",
      p1,
      p2,
      new Date().toISOString()
    );
    return true;
  } catch (err) {
    console.error("Gagal menyimpan telemetri ke SQLite:", err);
    return false;
  }
}

/**
 * Mengambil record telemetri terakhir dari SQLite
 */
export function getLatestTelemetry(): TelemetryData | null {
  try {
    const db = getDatabase();
    const row = db.prepare("SELECT * FROM telemetry_history ORDER BY id DESC LIMIT 1").get() as any;
    if (!row) return null;
    return {
      volume_jerigen: row.volume_jerigen,
      volume_ml: row.volume_ml,
      mangkuk_ml: row.mangkuk_ml,
      persen_mangkuk: row.persen_mangkuk,
      status_mangkuk: row.status_mangkuk,
      pompa1_status: row.pompa1 === "ON" ? "ON" : "OFF",
      pompa2_status: row.pompa2 === "ON" ? "ON" : "OFF",
      last_updated: new Date(row.created_at).toLocaleTimeString("id-ID"),
    };
  } catch (err) {
    console.error("Gagal mengambil telemetri dari SQLite:", err);
    return null;
  }
}

/**
 * Mengambil log konsumsi minum kucing dari SQLite
 */
export function getAllWaterLogs(limit = 20): WaterLog[] {
  try {
    const db = getDatabase();
    const rows = db.prepare("SELECT * FROM water_logs ORDER BY waktu DESC LIMIT ?").all(limit) as any[];
    return rows.map((r) => ({
      id: r.id,
      waktu: r.waktu,
      konsumsi_ml: r.konsumsi_ml,
      keterangan: r.keterangan || "Kucing Minum",
      cat_status: r.cat_status || "Selesai Minum",
    }));
  } catch (err) {
    console.error("Gagal mengambil log dari SQLite:", err);
    return generateSeedWaterLogs().slice(0, limit);
  }
}

/**
 * Menambahkan data minum kucing baru ke SQLite
 */
export function addWaterLog(konsumsi_ml: number, keterangan = "Kucing Minum", cat_status = "Selesai Minum"): WaterLog {
  const db = getDatabase();
  const waktu = new Date().toISOString();
  const info = db.prepare(
    "INSERT INTO water_logs (waktu, konsumsi_ml, keterangan, cat_status) VALUES (?, ?, ?, ?)"
  ).run(waktu, konsumsi_ml, keterangan, cat_status);

  return {
    id: Number(info.lastInsertRowid),
    waktu,
    konsumsi_ml,
    keterangan,
    cat_status,
  };
}

/**
 * Mengambil statistik agregasi konsumsi air 7 hari terakhir dari SQLite
 */
export function getDailyWaterStats(): DailyWaterStat[] {
  try {
    const db = getDatabase();
    const dayNames = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
    const stats: DailyWaterStat[] = [];

    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateOnlyStr = d.toISOString().split("T")[0]; // Format: YYYY-MM-DD
      const dayName = dayNames[d.getDay()];
      const displayDate = `${d.getDate()}/${d.getMonth() + 1}`;

      const row = db.prepare(`
        SELECT SUM(konsumsi_ml) as total
        FROM water_logs
        WHERE substr(waktu, 1, 10) = ?
      `).get(dateOnlyStr) as { total: number | null };

      stats.push({
        hari: dayName,
        tanggal: displayDate,
        konsumsi_ml: row?.total ?? 0,
      });
    }

    return stats;
  } catch (err) {
    console.error("Gagal menghitung statistik harian dari SQLite:", err);
    return generateSeedDailyStats();
  }
}
