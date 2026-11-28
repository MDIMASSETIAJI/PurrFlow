import { NextResponse } from "next/server";
import { saveTelemetry, getLatestTelemetry } from "@/lib/db";

export const dynamic = "force-dynamic";

/**
 * Next.js API Route: /api/telemetry
 * Menggunakan database lokal SQLite bawaan Next.js (data/purrflow.db)
 */
export async function GET() {
  const latest = getLatestTelemetry();
  return NextResponse.json({ status: "ok", data: latest });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    saveTelemetry(body);
    return NextResponse.json({ status: "success", message: "Data telemetri berhasil disimpan ke SQLite" });
  } catch (err: any) {
    return NextResponse.json({ status: "error", message: err.message || "Gagal menyimpan telemetri" }, { status: 400 });
  }
}
