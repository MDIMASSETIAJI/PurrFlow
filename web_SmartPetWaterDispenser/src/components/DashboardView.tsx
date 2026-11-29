"use client";

import React, { useState } from "react";
import { TelemetryData, DailyWaterStat, WaterLog } from "@/types/iot";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import {
  Download,
  RefreshCw,
  PlusCircle,
  Database,
  History,
  TrendingUp,
  Droplet,
  CheckCircle2,
} from "lucide-react";
import { logWaterConsumption } from "@/lib/supabase";

interface DashboardViewProps {
  telemetry: TelemetryData;
  onTogglePump1: (newState: "ON" | "OFF") => void;
  onTogglePump2?: (newState: "ON" | "OFF") => void;
  rawMqttMessage?: string;
  topicPump1: string;
  topicPump2?: string;
  mqttConnected?: boolean;
  dailyStats: DailyWaterStat[];
  logs: WaterLog[];
  onRefresh?: () => void;
  isLoading?: boolean;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  telemetry,
  onTogglePump1,
  onTogglePump2,
  mqttConnected = false,
  dailyStats = [],
  logs = [],
  onRefresh,
  isLoading = false,
}) => {
  const [isInserting, setIsInserting] = useState(false);

  const isLive = Boolean(telemetry.last_updated);
  const clampedPct = Math.min(100, Math.max(0, telemetry.volume_jerigen || 0));
  const isPump1On = telemetry.pompa1_status === "ON" || telemetry.pompa1_status === true;
  const isPump2On = telemetry.pompa2_status === "ON" || telemetry.pompa2_status === true || telemetry.pompa2_status === undefined;

  const statusMangkukText = telemetry.status_mangkuk?.toUpperCase() || (isLive ? "AMAN" : "MENUNGGU");
  const mangkukPct = typeof telemetry.persen_mangkuk !== "undefined"
    ? Math.min(100, Math.max(0, telemetry.persen_mangkuk))
    : 0;
  const mangkukMl = typeof telemetry.mangkuk_ml !== "undefined"
    ? Math.min(300, Math.max(0, telemetry.mangkuk_ml))
    : Math.round((mangkukPct / 100) * 300);

  const isMangkukAman =
    mangkukMl >= 200 &&
    !statusMangkukText.includes("RENDAH") &&
    !statusMangkukText.includes("KOSONG") &&
    !statusMangkukText.includes("KERING") &&
    !statusMangkukText.includes("MENUNGGU");

  // SVG circular calculations
  const size = 160;
  const strokeWidth = 10;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (clampedPct / 100) * circumference;

  // Analisis Riwayat Konsumsi Air
  const chartData = dailyStats;
  const totalWeekly = chartData.reduce((acc, curr) => acc + (curr.konsumsi_ml || 0), 0);
  const latestLog = logs.length > 0 ? logs[0] : null;
  const latestConsumption = latestLog ? `-${latestLog.konsumsi_ml} ml` : "-";

  const handleSimulateDrink = async () => {
    setIsInserting(true);
    const randomMl = Math.floor(Math.random() * 35) + 20; // 20 - 55 ml
    try {
      await logWaterConsumption(randomMl);
      if (onRefresh) {
        setTimeout(onRefresh, 500);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsInserting(false);
    }
  };

  const handleExportCsv = () => {
    if (!logs.length) return;
    const header = "Tanggal,Waktu,Keterangan,Jumlah_Konsumsi\n";
    const rows = logs
      .map((log) => {
        const dateObj = new Date(log.waktu);
        const tgl = !isNaN(dateObj.getTime()) ? dateObj.toISOString().slice(0, 10) : "-";
        const wkt = !isNaN(dateObj.getTime()) ? dateObj.toLocaleTimeString("id-ID") : "-";
        const ket = log.keterangan || "Kucing Minum";
        return `"${tgl}","${wkt}","${ket}","-${log.konsumsi_ml} ml"`;
      })
      .join("\n");
    const blob = new Blob([header + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `water_logs_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* 1. Top Main Card (Air Cadangan, Air Mangkuk, Kontrol Pompa) */}
      <section className="bg-white rounded-[28px] border border-slate-200/90 shadow-xl shadow-slate-900/10 hover:shadow-2xl hover:shadow-slate-900/15 transition-all duration-300 p-6 sm:p-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-center divide-y md:divide-y-0 md:divide-x divide-slate-200">
          
          {/* Kolom 1: Air Cadangan (Sensor Ultrasonik SRF05) */}
          <div className="flex flex-col items-center justify-center text-center px-4">
            <span className="text-sm font-bold text-slate-800">
              Air Cadangan
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-sky-100 text-sky-800 border border-sky-200 mt-1 mb-3">
              Sensor Ultrasonik SRF05
            </span>

            <div className="relative" style={{ width: size, height: size }}>
              <svg className="w-full h-full transform -rotate-90" viewBox={`0 0 ${size} ${size}`}>
                <defs>
                  <clipPath id="circleClip">
                    <circle cx={size / 2} cy={size / 2} r={radius - strokeWidth / 2} />
                  </clipPath>
                </defs>

                <circle
                  cx={size / 2}
                  cy={size / 2}
                  r={radius}
                  stroke="#e2e8f0"
                  strokeWidth={strokeWidth}
                  fill="transparent"
                />

                <circle
                  cx={size / 2}
                  cy={size / 2}
                  r={radius}
                  stroke="#0ea5e9"
                  strokeWidth={strokeWidth}
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  strokeLinecap="round"
                  className="transition-all duration-700 ease-out"
                  fill="transparent"
                />

                <g clipPath="url(#circleClip)">
                  <path
                    d="M 0 115 Q 40 100 80 115 T 160 115 L 160 160 L 0 160 Z"
                    fill="#38bdf8"
                    opacity="0.85"
                  />
                  <path
                    d="M 0 124 Q 45 110 90 124 T 180 124 L 180 160 L 0 160 Z"
                    fill="#0284c7"
                    opacity="0.9"
                  />
                </g>
              </svg>

              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-3xl sm:text-4xl font-black text-sky-600 tracking-tight">
                  {clampedPct}%
                </span>
                <span className="text-xs font-bold text-slate-600 -mt-0.5">
                  {((telemetry.volume_ml ?? Math.round((clampedPct / 100) * 9262)) / 1000).toFixed(1)} L / 9.3 L
                </span>
                <span className="text-[10px] text-slate-400 font-medium">
                  ({telemetry.volume_ml ?? Math.round((clampedPct / 100) * 9262)} ml)
                </span>
              </div>
            </div>

            <span className="text-[11px] text-slate-400 mt-2">
              Kapasitas Wadah Persegi 9,3 L (SRF05)
            </span>
          </div>

          {/* Kolom 2: Air Mangkuk (Sensor Water Level) */}
          <div className="flex flex-col items-center justify-center text-center px-4 pt-6 md:pt-0">
            <span className="text-sm font-bold text-slate-800">
              Air Mangkuk
            </span>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-sky-100 text-sky-800 border border-sky-200 mt-1 mb-2">
              Sensor Water Level
            </span>

            <div className="my-1 flex flex-col items-center">
              <span
                className={`text-3xl sm:text-4xl font-black tracking-tight ${
                  isMangkukAman ? "text-emerald-500" : "text-amber-500"
                }`}
              >
                {mangkukMl} ml
              </span>
              <span className="text-xs font-bold text-slate-600 -mt-0.5">
                {mangkukMl} / 300 ml ({mangkukPct}%)
              </span>
            </div>

            <div className="mb-3">
              {!telemetry.last_updated ? (
                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-600 border border-slate-200">
                  Menunggu Sensor Mangkuk
                </span>
              ) : statusMangkukText.includes("KERING") || mangkukMl < 12 ? (
                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200">
                  Kering (Tidak Ada Air)
                </span>
              ) : statusMangkukText.includes("RENDAH") || mangkukMl < 200 ? (
                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200">
                  Air Rendah (Perlu Refill)
                </span>
              ) : statusMangkukText.includes("SEDANG") || mangkukMl < 238 ? (
                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-sky-50 text-sky-700 border border-sky-200">
                  Air Sedang (Normal)
                </span>
              ) : (
                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  Air Penuh (Aman)
                </span>
              )}
            </div>

            <div className="w-full max-w-[210px] space-y-1.5">
              <div className="w-full bg-slate-100 rounded-full h-3.5 p-0.5 border border-slate-200 overflow-hidden shadow-inner">
                <div
                  className={`h-full rounded-full transition-all duration-700 ease-out ${
                    isMangkukAman
                      ? "bg-gradient-to-r from-emerald-400 to-teal-500"
                      : "bg-gradient-to-r from-amber-400 to-rose-500"
                  }`}
                  style={{ width: `${mangkukPct}%` }}
                />
              </div>

              <div className="flex justify-between text-[10px] font-medium text-slate-400 px-0.5">
                <span>0 ml (Kering)</span>
                <span className={mangkukMl < 200 ? "font-bold text-amber-600" : ""}>200 ml (Refill ON)</span>
                <span className={mangkukMl >= 238 ? "font-bold text-emerald-600" : ""}>238 ml (Penuh)</span>
              </div>
            </div>

            <span className="text-[11px] text-slate-400 mt-2">
              Kapasitas Mangkuk 300 ml (Sensor Water Level)
            </span>
          </div>

          {/* Kolom 3: Saklar Kontrol Pompa */}
          <div className="flex flex-col justify-center px-2 pt-6 md:pt-0 space-y-3">
            <div className="text-center md:text-left">
              <span className="text-sm font-bold text-slate-800 block">
                Kontrol Pompa
              </span>
              <span className="text-[11px] text-slate-400">
                Kendali Aktuator Dual-Channel
              </span>
            </div>

            {/* Pompa 1: Refill */}
            <div className={`p-3 rounded-xl border transition-all ${
              isPump1On
                ? "bg-emerald-50/90 border-emerald-300 shadow-2xs"
                : "bg-slate-50/80 border-slate-200"
            }`}>
              <div className="flex items-center justify-between mb-1">
                <div>
                  <span className="text-xs font-extrabold text-slate-800 block">Pompa 1 (Refill)</span>
                  <span className="text-[10px] text-slate-400 font-mono">Relay GPIO 27</span>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={isPump1On}
                  onClick={() => onTogglePump1(isPump1On ? "OFF" : "ON")}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                    isPump1On ? "bg-emerald-500 shadow-sm" : "bg-slate-300"
                  }`}
                  title="Saklar Manual Pompa 1 Refill"
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                      isPump1On ? "translate-x-5" : "translate-x-0"
                    }`}
                  />
                </button>
              </div>

              <div className="flex items-center justify-between text-[11px]">
                <span className={`font-bold ${isPump1On ? "text-emerald-700" : "text-slate-500"}`}>
                  {isPump1On ? "AKTIF (Mengisi Air)" : "STANDBY (Siaga)"}
                </span>
                <span className="text-[10px] text-slate-400">Auto: mangkuk &lt; 200 ml</span>
              </div>
            </div>

            {/* Pompa 2: Air Mancur */}
            <div className={`p-3 rounded-xl border transition-all ${
              isPump2On
                ? "bg-sky-50/90 border-sky-300 shadow-2xs"
                : "bg-slate-50/80 border-slate-200"
            }`}>
              <div className="flex items-center justify-between mb-1">
                <div>
                  <span className="text-xs font-extrabold text-slate-800 block">Pompa 2 (Air Mancur)</span>
                  <span className="text-[10px] text-slate-400 font-mono">Relay GPIO 26</span>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={isPump2On}
                  onClick={() => onTogglePump2 && onTogglePump2(isPump2On ? "OFF" : "ON")}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                    isPump2On ? "bg-sky-500 shadow-sm" : "bg-slate-300"
                  }`}
                  title="Saklar Manual Pompa 2 Air Mancur"
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                      isPump2On ? "translate-x-5" : "translate-x-0"
                    }`}
                  />
                </button>
              </div>

              <div className="flex items-center justify-between text-[11px]">
                <span className={`font-bold ${isPump2On ? "text-sky-700" : "text-slate-500"}`}>
                  {isPump2On ? "AKTIF (Air Mancur ON)" : "NONAKTIF (OFF)"}
                </span>
                <span className="text-[10px] text-sky-600 font-medium">Default: Selalu ON</span>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* 2. Middle Row: Grafik Konsumsi Mingguan & Status Analitik */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Kolom Kiri: Konsumsi Air Mingguan (ml) */}
        <div className="lg:col-span-2 bg-white rounded-[28px] border border-slate-200/90 shadow-xl shadow-slate-900/10 hover:shadow-2xl hover:shadow-slate-900/15 transition-all duration-300 p-6 sm:p-7">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-sky-500" />
              <h3 className="text-sm font-bold text-slate-800">
                Konsumsi Air Mingguan (ml)
              </h3>
            </div>
            {onRefresh && (
              <button
                onClick={onRefresh}
                disabled={isLoading}
                title="Refresh data database"
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? "animate-spin text-sky-600" : ""}`} />
              </button>
            )}
          </div>

          <div className="w-full h-56">
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                  <XAxis
                    dataKey="hari"
                    stroke="#94a3b8"
                    tick={{ fill: "#64748b", fontSize: 11 }}
                    axisLine={{ stroke: "#e2e8f0" }}
                    tickLine={false}
                  />
                  <YAxis
                    stroke="#94a3b8"
                    tick={{ fill: "#64748b", fontSize: 11 }}
                    axisLine={{ stroke: "#e2e8f0" }}
                    tickLine={false}
                  />
                  <Tooltip
                    cursor={{ fill: "rgba(241, 245, 249, 0.6)" }}
                    formatter={(val: any) => [`${val} ml`, "Konsumsi"]}
                  />
                  <Bar dataKey="konsumsi_ml" radius={[4, 4, 0, 0]}>
                    {chartData.map((_, index) => (
                      <Cell key={`bar-${index}`} fill="#0ea5e9" />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center border border-dashed border-slate-200 rounded-xl bg-slate-50/50 text-center p-4">
                <Database className="w-7 h-7 text-slate-300 mb-1.5" />
                <span className="text-xs font-bold text-slate-600 mb-0.5">
                  Belum Ada Data Konsumsi Mingguan
                </span>
                <p className="text-[11px] text-slate-400 max-w-sm">
                  Grafik akan terisi otomatis saat hewan minum atau saat data tersimpan di tabel <code>water_logs</code>.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Kolom Kanan: Status Ringkasan Hidrasi */}
        <div className="bg-white rounded-[28px] border border-slate-200/90 shadow-xl shadow-slate-900/10 hover:shadow-2xl hover:shadow-slate-900/15 transition-all duration-300 p-6 sm:p-7 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Droplet className="w-4 h-4 text-sky-500" />
              <h3 className="text-sm font-bold text-slate-800">
                Ringkasan Hidrasi
              </h3>
            </div>

            <div className="space-y-4 text-xs">
              <div>
                <span className="text-slate-400 block mb-0.5">Evaluasi Asupan</span>
                <span className="font-bold text-slate-700 block">
                  Konsumsi Mingguan Terpantau
                </span>
              </div>

              <div>
                <span className="text-slate-400 block mb-0.5">Air mangkuk (Sensor Water Level)</span>
                <span className="text-sm font-black text-emerald-600 block">
                  {isMangkukAman ? "Aman & Siap Minum" : "Perlu Refill"}
                </span>
              </div>

              <div>
                <span className="text-slate-400 block mb-0.5">Jumlah Minum Terakhir</span>
                <span className="text-sm font-black text-slate-800 block">
                  {latestConsumption}
                </span>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Total 7 Hari:</span>
            <span className="font-bold text-sky-600 text-sm">{totalWeekly} ml</span>
          </div>
        </div>

      </div>

      {/* 3. Bottom Card: Tabel Log Riwayat Minum Kucing */}
      <section className="bg-white rounded-[28px] border border-slate-200/90 shadow-xl shadow-slate-900/10 hover:shadow-2xl hover:shadow-slate-900/15 transition-all duration-300 p-6 sm:p-7 overflow-hidden">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <History className="w-4 h-4 text-sky-500" />
            <h3 className="text-sm font-bold text-slate-800">
              Log Riwayat Minum Kucing
            </h3>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleExportCsv}
              disabled={!logs.length}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition active:scale-95 disabled:opacity-50 cursor-pointer"
              title="Ekspor CSV"
            >
              <Download className="w-3.5 h-3.5 text-slate-500" />
              <span>Ekspor</span>
            </button>

            <button
              onClick={handleSimulateDrink}
              disabled={isInserting}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-500 hover:bg-sky-600 text-white text-xs font-semibold transition shadow-xs active:scale-95 disabled:opacity-50 cursor-pointer"
              title="Simulasikan Kucing Minum untuk Menguji Log Database"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>{isInserting ? "Menyimpan..." : "Catat Minum"}</span>
            </button>
          </div>
        </div>

        {/* Clean Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 text-slate-500 font-bold">
              <tr>
                <th className="py-2.5 px-3">Tanggal</th>
                <th className="py-2.5 px-3">Waktu</th>
                <th className="py-2.5 px-3">Keterangan Aktivitas</th>
                <th className="py-2.5 px-3 text-right">Jumlah Konsumsi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {logs.length > 0 ? (
                logs.slice(0, 10).map((log) => {
                  const dateObj = new Date(log.waktu);
                  const tgl = !isNaN(dateObj.getTime())
                    ? dateObj.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })
                    : "-";
                  const wkt = !isNaN(dateObj.getTime())
                    ? dateObj.toLocaleTimeString("id-ID")
                    : "-";
                  return (
                    <tr key={log.id} className="hover:bg-slate-50 transition-colors">
                      <td className="py-3 px-3 font-medium text-slate-700">{tgl}</td>
                      <td className="py-3 px-3 text-slate-500">{wkt}</td>
                      <td className="py-3 px-3 text-slate-600">
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-sky-50 text-sky-700 border border-sky-100">
                          {log.keterangan || "Kucing Minum"}
                        </span>
                      </td>
                      <td className="py-3 px-3 font-bold text-slate-800 text-right">
                        <span className="text-emerald-600 font-bold">-{log.konsumsi_ml} ml</span>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={4} className="py-12 text-center text-slate-400">
                    <div className="flex flex-col items-center justify-center gap-1.5">
                      <Database className="w-7 h-7 text-slate-300" />
                      <span className="text-xs font-bold text-slate-600">
                        Belum ada riwayat minum di database lokal
                      </span>
                      <span className="text-[11px] text-slate-400 max-w-sm">
                        Data riwayat dari tabel <code>water_logs</code> (SQLite lokal <code>purrflow.db</code>) akan muncul di sini secara real-time. Anda juga dapat menekan tombol &ldquo;Catat Minum&rdquo; di atas untuk menguji input data.
                      </span>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
