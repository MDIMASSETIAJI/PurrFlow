"use client";

import React, { useState } from "react";
import { DailyWaterStat, WaterLog } from "@/types/iot";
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
import { Download, RefreshCw, PlusCircle, Database } from "lucide-react";
import { logWaterConsumption } from "@/lib/supabase";

interface RiwayatViewProps {
  dailyStats: DailyWaterStat[];
  logs: WaterLog[];
  onRefresh?: () => void;
  isLoading?: boolean;
}

export const RiwayatView: React.FC<RiwayatViewProps> = ({
  dailyStats,
  logs,
  onRefresh,
  isLoading = false,
}) => {
  const [isInserting, setIsInserting] = useState(false);

  // MURNI DATA DATABASE (TIDAK ADA DATA DUMMY / PALSU)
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
      
      {/* Top Row: Grafik Konsumsi Mingguan & Status Card (Sesuai Referensi) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Kolom Kiri: Konsumsi Air Mingguan (ml) */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/90 shadow-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-slate-800">
              Konsumsi Air Mingguan (ml)
            </h3>
            {onRefresh && (
              <button
                onClick={onRefresh}
                disabled={isLoading}
                title="Refresh data"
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
                      <Cell key={`bar-${index}`} fill="#22c55e" />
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
                  Grafik akan terbentuk otomatis saat kucing minum atau saat data tercatat di tabel <code>water_logs</code> database SQLite lokal.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Kolom Kanan: Status Card (Sesuai Referensi) */}
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-6 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-800 mb-4">
              Status
            </h3>

            <div className="space-y-4 text-xs">
              <div>
                <span className="text-slate-400 block mb-0.5">Status</span>
                <span className="font-bold text-slate-700 block">
                  Konsumsi Air Mingguan
                </span>
              </div>

              <div>
                <span className="text-slate-400 block mb-0.5">Air mangkuk (Sensor Merah)</span>
                <span className="text-sm font-black text-emerald-600 block">
                  Aman
                </span>
              </div>

              <div>
                <span className="text-slate-400 block mb-0.5">Jumlah Konsumsi</span>
                <span className="text-sm font-black text-slate-800 block">
                  {latestConsumption}
                </span>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Total 7 Hari:</span>
            <span className="font-bold text-slate-800">{totalWeekly} ml</span>
          </div>
        </div>

      </div>

      {/* Bottom Card: Log Histori Minum Kucing Table (Sesuai Referensi) */}
      <section className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-bold text-slate-800">
            Log Histori Minum Kucing
          </h3>

          <div className="flex items-center gap-2">
            <button
              onClick={handleExportCsv}
              disabled={!logs.length}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition active:scale-95 disabled:opacity-50"
              title="Ekspor CSV"
            >
              <Download className="w-3.5 h-3.5 text-slate-500" />
              <span>Ekspor</span>
            </button>

            <button
              onClick={handleSimulateDrink}
              disabled={isInserting}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-500 hover:bg-sky-600 text-white text-xs font-semibold transition shadow-xs active:scale-95 disabled:opacity-50"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>Catat Minum</span>
            </button>
          </div>
        </div>

        {/* Clean Table (Tanggal, Waktu, Keterangan, Jumlah Konsumsi) */}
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

