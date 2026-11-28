"use client";

import React from "react";
import { Waves, CheckCircle2, AlertCircle, RefreshCw, Play, Square } from "lucide-react";

interface BowlStatusCardProps {
  status: string; // "PENUH" | "NORMAL" | "RENDAH" | "KOSONG"
  pompa1Status?: "ON" | "OFF" | boolean;
  onTogglePump1?: (newState: "ON" | "OFF") => void;
}

export const BowlStatusCard: React.FC<BowlStatusCardProps> = ({
  status = "MENUNGGU DATA",
  pompa1Status = "OFF",
  onTogglePump1,
}) => {
  const normStatus = String(status).toUpperCase();
  const isWaiting = normStatus.includes("MENUNGGU") || !status;
  const isPenuh = normStatus.includes("PENUH") || normStatus.includes("FULL");
  const isNormal = normStatus.includes("NORMAL") || normStatus.includes("CUKUP");
  const isRendah = normStatus.includes("RENDAH") || normStatus.includes("LOW");
  const isKosong = normStatus.includes("KOSONG") || normStatus.includes("EMPTY");

  const isSafe = isPenuh || isNormal;
  const isPump1Active = pompa1Status === "ON" || pompa1Status === true;

  const levelPercentage = isWaiting ? 0 : isPenuh ? 100 : isNormal ? 75 : isRendah ? 35 : 12;

  return (
    <div className="device-card p-5 sm:p-6 flex flex-col justify-between group">
      {/* Top Light Blue Header Aura */}
      <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-sky-400 via-blue-500 to-sky-600" />

      {/* Card Header */}
      <div className="flex items-center justify-between pb-3.5 border-b border-sky-200/80">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-sky-500 via-sky-600 to-blue-700 text-white flex items-center justify-center shadow-md shadow-sky-500/25">
            <Waves className="w-5 h-5 fill-white/20 stroke-[2.2]" />
          </div>
          <div>
            <h3 className="text-sm font-extrabold text-slate-900">
              Status Mangkuk Minum
            </h3>
            <p className="text-xs text-sky-800 font-semibold">Sensor Water Level Contact</p>
          </div>
        </div>

        {/* Status Chip */}
        <span
          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border transition-colors shadow-2xs ${
            isWaiting
              ? "bg-slate-50 text-slate-600 border-slate-200"
              : isSafe
              ? "bg-sky-200/90 text-sky-950 border-sky-300"
              : "bg-amber-100/90 text-amber-900 border-amber-300"
          }`}
        >
          {isWaiting ? (
            <span>Menunggu Sinyal</span>
          ) : isSafe ? (
            <>
              <CheckCircle2 className="w-3.5 h-3.5 text-sky-600" />
              Siap Minum
            </>
          ) : (
            <>
              <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
              Perlu Isi Air
            </>
          )}
        </span>
      </div>

      {/* Stylized Interactive Water Bowl Vessel */}
      <div className="my-3 flex flex-col items-center">
        <div className="w-full max-w-[240px] relative">
          
          {/* Bowl Rim in Light Blue */}
          <div className="h-2.5 w-full bg-sky-300 rounded-full mb-1 shadow-inner border border-sky-400" />

          {/* Bowl Vessel Container */}
          <div className="relative h-28 w-full bg-gradient-to-b from-sky-100 to-blue-50 rounded-b-[2.5rem] border-2 border-sky-300 overflow-hidden shadow-inner flex flex-col justify-end">
            
            {/* Measurement Guidelines */}
            <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-2.5 z-10 opacity-75">
              <div className="w-full border-b border-dashed border-sky-400 flex justify-end">
                <span className="text-[9px] font-mono font-bold text-sky-900 -mt-2">100% (Maksimal)</span>
              </div>
              <div className="w-full border-b border-dashed border-sky-400 flex justify-end">
                <span className="text-[9px] font-mono font-bold text-sky-800 -mt-2">50% (Normal)</span>
              </div>
              <div className="w-full border-b border-dashed border-rose-400 flex justify-end">
                <span className="text-[9px] font-mono font-bold text-rose-600 -mt-2">Batas Refill (Min)</span>
              </div>
            </div>

            {/* Liquid Fill with Light Blue Crystal Gradient */}
            <div
              className={`w-full transition-all duration-700 ease-out relative flex items-center justify-center ${
                isSafe
                  ? "bg-gradient-to-t from-blue-700 via-sky-500 to-sky-300"
                  : "bg-gradient-to-t from-amber-600 via-amber-500 to-amber-300"
              }`}
              style={{ height: `${levelPercentage}%` }}
            >
              {/* Surface highlight line */}
              <div className="absolute top-0 left-0 right-0 h-1.5 bg-white/50" />

              {/* Water Content Label */}
              {levelPercentage > 20 && (
                <span className="text-xs font-black text-white drop-shadow-sm z-20">
                  {levelPercentage}%
                </span>
              )}
            </div>
          </div>

          {/* Bowl Base Stand */}
          <div className="h-2 w-2/3 mx-auto bg-sky-400 rounded-b-md shadow-xs" />
        </div>

        {/* Level Description */}
        <div className="mt-2.5 flex items-center justify-between w-full px-1 text-xs">
          <span className="text-sky-800 font-semibold">Status Wadah:</span>
          <span className={`font-black ${isSafe ? "text-sky-950" : "text-amber-800"}`}>
            {isWaiting ? "Menunggu Data" : isPenuh ? "Penuh (Optimal)" : isNormal ? "Cukup Tersedia" : isRendah ? "Tingkat Rendah" : "Mangkuk Kosong"}
          </span>
        </div>
      </div>

      {/* Sub-system Status: Pompa 1 (Dispenser Auto/Manual Refill) */}
      <div className="pt-3 border-t border-sky-200/80">
        <div className="p-3.5 rounded-xl bg-white/85 border border-sky-200 flex items-center justify-between shadow-2xs">
          <div className="flex items-center gap-3">
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center transition-colors shadow-2xs ${
                isPump1Active
                  ? "bg-sky-600 text-white"
                  : "bg-sky-100 text-sky-600 border border-sky-200"
              }`}
            >
              <RefreshCw
                className={`w-4 h-4 ${
                  isPump1Active ? "animate-spin text-white" : ""
                }`}
              />
            </div>
            <div>
              <span className="text-xs font-extrabold text-slate-900 block">
                Pompa 1 (Pengisi Air)
              </span>
              <span className="text-[11px] text-sky-800 font-medium">
                {isPump1Active ? "Sedang Mengalirkan Air..." : "Standby Otomatis"}
              </span>
            </div>
          </div>

          {onTogglePump1 && (
            <button
              onClick={() => onTogglePump1(isPump1Active ? "OFF" : "ON")}
              className={`px-3.5 py-2 rounded-xl text-xs font-extrabold transition-all shadow-md flex items-center gap-1.5 active:scale-95 ${
                isPump1Active
                  ? "bg-rose-600 hover:bg-rose-700 text-white shadow-rose-600/30"
                  : "bg-gradient-to-r from-sky-600 to-blue-700 hover:from-sky-500 hover:to-blue-600 text-white shadow-sky-600/30"
              }`}
              title="Klik untuk menyalakan/mematikan Pompa 1 secara langsung"
            >
              {isPump1Active ? (
                <>
                  <Square className="w-3 h-3 fill-current" />
                  <span>Stop</span>
                </>
              ) : (
                <>
                  <Play className="w-3 h-3 fill-current" />
                  <span>Isi Mangkuk</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
