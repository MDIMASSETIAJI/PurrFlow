"use client";

import React from "react";
import { Heart, Activity, CheckCircle2, Droplet, Clock } from "lucide-react";
import { WaterLog } from "@/types/iot";

interface PetHydrationCardProps {
  logs: WaterLog[];
  dailyTargetMl?: number;
}

export const PetHydrationCard: React.FC<PetHydrationCardProps> = ({
  logs,
  dailyTargetMl = 250, // Standar kebutuhan minum kucing (~50ml / kg berat badan)
}) => {
  // Hitung total minum untuk hari ini saja
  const todayStr = new Date().toDateString();
  const todayLogs = logs.filter((log) => {
    const logDate = new Date(log.waktu);
    return !isNaN(logDate.getTime()) && logDate.toDateString() === todayStr;
  });

  const totalDrankToday = todayLogs.reduce((acc, curr) => acc + (curr.konsumsi_ml || 0), 0);
  const percentage = Math.min(100, Math.round((totalDrankToday / dailyTargetMl) * 100));

  // Hitung selisih waktu dari minum terakhir
  const latestLog = logs.length > 0 ? logs[0] : null;
  let lastDrinkTimeText = "Belum ada catatan";

  if (latestLog) {
    const diffMs = Date.now() - new Date(latestLog.waktu).getTime();
    const diffMinutes = Math.floor(diffMs / (1000 * 60));
    if (diffMinutes < 1) {
      lastDrinkTimeText = "Baru saja";
    } else if (diffMinutes < 60) {
      lastDrinkTimeText = `${diffMinutes} menit yang lalu`;
    } else {
      const diffHours = Math.floor(diffMinutes / 60);
      lastDrinkTimeText = `${diffHours} jam yang lalu`;
    }
  }

  const isGoalReached = percentage >= 80;

  return (
    <div className="device-card p-5 sm:p-6 flex flex-col justify-between group">
      {/* Top Light Blue Header Aura */}
      <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-sky-400 via-blue-500 to-sky-600" />

      {/* Card Header */}
      <div className="flex items-center justify-between pb-3.5 border-b border-sky-200/80">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-rose-500 via-pink-600 to-rose-700 text-white flex items-center justify-center shadow-md shadow-rose-600/25">
            <Heart className="w-5 h-5 fill-white/20 stroke-[2.2]" />
          </div>
          <div>
            <h3 className="text-sm font-extrabold text-slate-900">
              Target Hidrasi Kucing
            </h3>
            <p className="text-xs text-sky-800 font-semibold">Evaluasi Asupan Cairan Harian</p>
          </div>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border transition-colors shadow-2xs ${
            isGoalReached
              ? "bg-sky-200/90 text-sky-950 border-sky-300"
              : "bg-blue-100 text-blue-900 border-blue-300"
          }`}
        >
          {isGoalReached ? (
            <>
              <CheckCircle2 className="w-3.5 h-3.5 text-sky-600" />
              Target Tercapai
            </>
          ) : (
            <>
              <Activity className="w-3.5 h-3.5 text-blue-600" />
              Proses Hidrasi
            </>
          )}
        </span>
      </div>

      {/* Progress & Target Section */}
      <div className="my-4 space-y-3">
        <div className="flex items-baseline justify-between">
          <span className="text-xs font-bold text-slate-700">Pencapaian Hari Ini</span>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-black text-slate-900">{totalDrankToday}</span>
            <span className="text-xs text-slate-500 font-semibold">/ {dailyTargetMl} ml</span>
            <span className="text-xs font-black text-white ml-1.5 bg-gradient-to-r from-sky-600 to-blue-700 px-2.5 py-0.5 rounded-full shadow-xs">
              {percentage}%
            </span>
          </div>
        </div>

        {/* Layered Progress Bar with Light Blue Gradient */}
        <div className="relative">
          <div className="w-full h-4 bg-sky-200/90 rounded-full overflow-hidden border border-sky-300 shadow-inner">
            <div
              className={`h-full rounded-full transition-all duration-700 ${
                isGoalReached
                  ? "bg-gradient-to-r from-sky-500 via-blue-500 to-blue-600"
                  : "bg-gradient-to-r from-sky-400 to-blue-500"
              }`}
              style={{ width: `${percentage}%` }}
            />
          </div>
          {/* Target marker pip at 100% */}
          <div className="flex justify-between items-center text-[10px] text-sky-900 font-mono font-bold mt-1.5 px-1">
            <span>0 ml</span>
            <span>125 ml</span>
            <span className="font-black text-blue-900">{dailyTargetMl} ml (Target)</span>
          </div>
        </div>
      </div>

      {/* Health Metric Highlights */}
      <div className="grid grid-cols-2 gap-2.5 pt-3 border-t border-sky-200/80">
        <div className="p-3 rounded-xl bg-white/80 border border-sky-200 text-left">
          <span className="flex items-center gap-1.5 text-[11px] text-sky-800 font-semibold mb-1">
            <Clock className="w-3.5 h-3.5 text-sky-600" /> Terakhir Minum
          </span>
          <span className="text-xs sm:text-sm font-extrabold text-slate-900 block">{lastDrinkTimeText}</span>
        </div>

        <div className="p-3 rounded-xl bg-sky-200/80 border border-sky-300 text-left">
          <span className="flex items-center gap-1.5 text-[11px] text-sky-950 font-bold mb-1">
            <Droplet className="w-3.5 h-3.5 text-blue-600" /> Sesi Minum Hari Ini
          </span>
          <span className="text-xs sm:text-sm font-black text-blue-900 block">
            {todayLogs.length > 0 ? `${todayLogs.length} Kali Sesi` : "Belum tercatat"}
          </span>
        </div>
      </div>
    </div>
  );
};
