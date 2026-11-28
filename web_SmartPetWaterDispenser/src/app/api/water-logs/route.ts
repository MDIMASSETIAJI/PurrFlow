import { NextResponse } from "next/server";
import { getAllWaterLogs, getDailyWaterStats, addWaterLog, getLatestTelemetry } from "@/lib/db";

export const dynamic = "force-dynamic";

/**
 * Next.js API Route: /api/water-logs
 * Menggunakan database lokal SQLite bawaan Next.js (data/purrflow.db)
 */
export async function GET() {
  try {
    const logs = getAllWaterLogs(20);
    const stats = getDailyWaterStats();
    const lastTelemetry = getLatestTelemetry();

    return NextResponse.json({
      status: "success",
      source: "sqlite",
      logs,
      stats,
      last_telemetry: lastTelemetry,
      message: "Data riwayat & statistik dari database SQLite lokal (purrflow.db)",
    });
  } catch (err: any) {
    return NextResponse.json({ status: "error", message: err.message || "Gagal memuat log SQLite" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const konsumsi = Number(body.konsumsi_ml || body.volume_ml || 40);
    const ket = body.keterangan || "Kucing Minum";
    const status = body.cat_status || "Selesai Minum";

    const newLog = addWaterLog(konsumsi, ket, status);
    return NextResponse.json({ status: "success", log: newLog });
  } catch (err: any) {
    return NextResponse.json({ status: "error", message: err.message || "Gagal menambah log" }, { status: 400 });
  }
}
