"use client";

import React from "react";
import { TelemetryData } from "@/types/iot";

interface DashboardViewProps {
  telemetry: TelemetryData;
  onTogglePump1: (newState: "ON" | "OFF") => void;
  onTogglePump2?: (newState: "ON" | "OFF") => void;
  rawMqttMessage?: string;
  topicPump1: string;
  topicPump2?: string;
  mqttConnected?: boolean;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  telemetry,
  onTogglePump1,
  onTogglePump2,
  mqttConnected = false,
}) => {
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
    mangkukMl >= 90 &&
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

  return (
    <div className="space-y-4">
      {/* Top Main Card (3 Kolom Bersih: Air Cadangan Ultrasonik, Air Mangkuk Sensor Merah, Kontrol Pompa) */}
      <section className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-6 sm:p-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-center divide-y md:divide-y-0 md:divide-x divide-slate-100">
          
          {/* Kolom 1: Air Cadangan (Sensor Ultrasonik HC-SR04) */}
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
                  {/* Clip Path for Inner Wave */}
                  <clipPath id="circleClip">
                    <circle cx={size / 2} cy={size / 2} r={radius - strokeWidth / 2} />
                  </clipPath>
                </defs>

                {/* Background Ring */}
                <circle
                  cx={size / 2}
                  cy={size / 2}
                  r={radius}
                  stroke="#e2e8f0"
                  strokeWidth={strokeWidth}
                  fill="transparent"
                />

                {/* Progress Ring (Light Blue) */}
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

                {/* Inner Wave Graphic (Sesuai Referensi PurrFlow) */}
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

              {/* Center Percentage */}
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

          {/* Kolom 2: Air Mangkuk (Sensor Water Level Warna Merah) */}
          <div className="flex flex-col items-center justify-center text-center px-4 pt-6 md:pt-0">
            <span className="text-sm font-bold text-slate-800">
              Air Mangkuk
            </span>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200 mt-1 mb-2">
              Sensor Water Level Merah
            </span>

            {/* Tampilan Volume Mililiter (ml) Besar & Persentase */}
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

            {/* Status Pill Badge Realistis Sesuai 4 Kategori Sensor */}
            <div className="mb-3">
              {!telemetry.last_updated ? (
                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-600 border border-slate-200">
                  Menunggu Sensor Mangkuk
                </span>
              ) : statusMangkukText.includes("KERING") || mangkukMl < 12 ? (
                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200">
                  Kering (Tidak Ada Air)
                </span>
              ) : statusMangkukText.includes("RENDAH") || mangkukMl < 144 ? (
                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200">
                  Air Rendah (Perlu Refill)
                </span>
              ) : statusMangkukText.includes("SEDANG") || mangkukMl < 240 ? (
                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-sky-50 text-sky-700 border border-sky-200">
                  Air Sedang (Normal)
                </span>
              ) : (
                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  Air Penuh (Aman)
                </span>
              )}
            </div>

            {/* Visual Bar Ketinggian Air Mangkuk */}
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

              {/* Indikator Titik Level dalam ml */}
              <div className="flex justify-between text-[10px] font-medium text-slate-400 px-0.5">
                <span>0 ml (Kering)</span>
                <span className={mangkukPct <= 30 ? "font-bold text-amber-600" : ""}>90 ml (Refill)</span>
                <span>300 ml (Penuh)</span>
              </div>
            </div>

            <span className="text-[11px] text-slate-400 mt-2">
              Kapasitas Mangkuk 300 ml (Sensor Merah)
            </span>
          </div>

          {/* Kolom 3: Saklar Kontrol Pompa (Refill & Air Mancur) */}
          <div className="flex flex-col justify-center px-2 pt-6 md:pt-0 space-y-3">
            <div className="text-center md:text-left">
              <span className="text-sm font-bold text-slate-800 block">
                Kontrol Pompa
              </span>
              <span className="text-[11px] text-slate-400">
                Kendali Aktuator Dual-Channel
              </span>
            </div>

            {/* Tile Pompa 1: Refill Mangkuk */}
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
                <span className="text-[10px] text-slate-400">Auto: mangkuk ≤ 30%</span>
              </div>
            </div>

            {/* Tile Pompa 2: Air Mancur (Water Fountain) */}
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
    </div>
  );
};
