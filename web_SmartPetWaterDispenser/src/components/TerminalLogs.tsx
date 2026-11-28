"use client";

import React, { useState } from "react";
import { WaterLog } from "@/types/iot";
import { ClipboardList, PlusCircle, Database, CheckCircle2, Clock, Code, Download } from "lucide-react";
import { logWaterConsumption } from "@/lib/supabase";

interface TerminalLogsProps {
  logs: WaterLog[];
  onRefresh?: () => void;
  rawMqttMessage?: string;
  onSimulateDrink?: (consumedMl: number) => void;
}

export const TerminalLogs: React.FC<TerminalLogsProps> = ({
  logs,
  onRefresh,
  rawMqttMessage,
  onSimulateDrink,
}) => {
  const [activeTab, setActiveTab] = useState<"table" | "raw">("table");
  const [isInserting, setIsInserting] = useState(false);

  const handleSimulateDrink = async () => {
    setIsInserting(true);
    const randomMl = Math.floor(Math.random() * 35) + 25; // 25 - 60 ml
    try {
      await logWaterConsumption(randomMl);
      if (onSimulateDrink) {
        onSimulateDrink(randomMl);
      }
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
    const header = "ID,Timestamp_Waktu,Konsumsi_ml,Status_Minum\n";
    const rows = logs
      .map((log) => {
        const status = log.konsumsi_ml >= 50 ? "Minum Banyak" : log.konsumsi_ml >= 30 ? "Minum Normal" : "Minum Sedikit";
        return `${log.id},"${log.waktu}",${log.konsumsi_ml},"${status}"`;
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
    <div className="device-card overflow-hidden flex flex-col justify-between group">
      {/* Top Light Blue Aura */}
      <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-sky-400 via-blue-500 to-sky-600" />

      {/* Header Card */}
      <div className="p-4 sm:p-5 border-b border-sky-200/80 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-sky-500 via-sky-600 to-blue-700 text-white flex items-center justify-center shadow-md shadow-sky-500/25">
            <ClipboardList className="w-5 h-5 fill-white/20 stroke-[2.2]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-extrabold text-slate-900">
                Log Riwayat Minum Kucing
              </h3>
              <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-sky-200 text-sky-950 border border-sky-300 font-bold">
                water_logs
              </span>
            </div>
            <p className="text-xs text-sky-800 font-semibold">Catatan riil waktu dan volume cairan yang diminum</p>
          </div>
        </div>

        {/* Tab & Simulation Button */}
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <div className="inline-flex rounded-xl border border-sky-200 p-0.5 bg-white/90 text-xs shadow-2xs">
            <button
              onClick={() => setActiveTab("table")}
              className={`px-3 py-1 rounded-lg font-bold transition ${
                activeTab === "table"
                  ? "bg-sky-600 text-white shadow-xs"
                  : "text-sky-800 hover:text-sky-950"
              }`}
            >
              Tabel ({logs.length})
            </button>
            <button
              onClick={() => setActiveTab("raw")}
              className={`px-3 py-1 rounded-lg font-bold transition flex items-center gap-1 ${
                activeTab === "raw"
                  ? "bg-sky-600 text-white shadow-xs"
                  : "text-sky-800 hover:text-sky-950"
              }`}
            >
              <Code className="w-3 h-3 text-sky-600" />
              Paket MQTT
            </button>
          </div>

          <button
            onClick={handleExportCsv}
            disabled={!logs.length}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-sky-100 text-sky-900 text-xs font-bold transition border border-sky-300 active:scale-95 disabled:opacity-50 shadow-2xs"
            title="Unduh log riwayat dalam format CSV"
          >
            <Download className="w-3.5 h-3.5 text-sky-600" />
            <span className="hidden md:inline">Ekspor CSV</span>
          </button>

          <button
            onClick={handleSimulateDrink}
            disabled={isInserting}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-sky-600 to-blue-700 hover:from-sky-500 hover:to-blue-600 text-white text-xs font-extrabold transition shadow-md shadow-sky-600/25 active:scale-95 disabled:opacity-50"
            title="Tambah catatan minum ke database"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>Catat Minum</span>
          </button>
        </div>
      </div>

      {/* Table Content */}
      <div className="min-h-[240px] max-h-[300px] overflow-y-auto">
        {activeTab === "table" ? (
          <table className="w-full text-left text-xs">
            <thead className="bg-sky-200/90 text-sky-950 uppercase text-[11px] font-black sticky top-0 border-b border-sky-300">
              <tr>
                <th className="py-2.5 px-4">ID</th>
                <th className="py-2.5 px-4">Waktu Tercatat</th>
                <th className="py-2.5 px-4 text-right">Volume</th>
                <th className="py-2.5 px-4 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {logs.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-8 text-center text-slate-400">
                    Belum ada riwayat konsumsi air. Data akan bertambah otomatis saat kucing minum.
                  </td>
                </tr>
              ) : (
                logs.map((log, idx) => {
                  const dateObj = new Date(log.waktu);
                  const formattedTime = !isNaN(dateObj.getTime())
                    ? dateObj.toLocaleString("id-ID", {
                        day: "2-digit",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                      })
                    : log.waktu;

                  const isLatest = idx === 0;

                  return (
                    <tr
                      key={log.id || idx}
                      className={`hover:bg-emerald-50/30 transition-colors ${
                        isLatest ? "bg-emerald-50/40" : ""
                      }`}
                    >
                      <td className="py-2.5 px-4 font-mono text-slate-400">
                        #{log.id}
                      </td>
                      <td className="py-2.5 px-4">
                        <div className="flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-slate-400" />
                          <span className="font-semibold text-slate-800">{formattedTime}</span>
                          {isLatest && (
                            <span className="text-[10px] px-2 py-0.2 rounded-full bg-emerald-100 text-emerald-800 font-bold ml-1">
                              Terbaru
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-2.5 px-4 text-right">
                        <span className="font-bold text-slate-900">
                          {log.konsumsi_ml}
                        </span>
                        <span className="text-slate-400 ml-1">ml</span>
                      </td>
                      <td className="py-2.5 px-4 text-center">
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-100">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                          {log.konsumsi_ml >= 50
                            ? "Minum Banyak"
                            : log.konsumsi_ml >= 30
                            ? "Minum Normal"
                            : "Minum Sedikit"}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        ) : (
          <div className="p-4 bg-slate-900 text-slate-200 font-mono text-xs rounded-b-xl overflow-x-auto">
            <div className="text-[11px] text-slate-400 pb-2 mb-2 border-b border-slate-800">
              Payload Terakhir dari Topik: <span className="text-emerald-400">telemetry/water_dispenser</span>
            </div>
            <pre className="text-emerald-300 whitespace-pre-wrap break-all leading-relaxed">
              {rawMqttMessage || JSON.stringify({
                status: "ONLINE",
                broker: "broker.hivemq.com:8884",
                keterangan: "Menunggu payload telemetri terbaru dari perangkat..."
              }, null, 2)}
            </pre>
          </div>
        )}
      </div>

      {/* Footer Info */}
      <div className="px-4 py-2.5 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
        <div className="flex items-center gap-1.5">
          <Database className="w-3.5 h-3.5 text-slate-400" />
          <span>Tabel: <code className="text-slate-700 font-mono font-semibold">public.water_logs</code></span>
        </div>
        <span>Total {logs.length} data riwayat</span>
      </div>
    </div>
  );
};
