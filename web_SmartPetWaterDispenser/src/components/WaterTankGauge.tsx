"use client";

import React from "react";
import { Droplets, AlertTriangle, CheckCircle2, Waves } from "lucide-react";

interface WaterTankGaugeProps {
  percentage: number;
  volumeMl?: number;
  maxCapacityMl?: number;
}

export const WaterTankGauge: React.FC<WaterTankGaugeProps> = ({
  percentage = 0,
  volumeMl,
  maxCapacityMl = 2000,
}) => {
  const clampedPct = Math.min(100, Math.max(0, percentage));
  const currentVolume = volumeMl ?? Math.round((clampedPct / 100) * maxCapacityMl);
  const isLow = clampedPct <= 20;

  // SVG Circular Gauge calculations
  const size = 190;
  const strokeWidth = 13;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (clampedPct / 100) * circumference;

  // Estimasi hari bertahan (asumsi konsumsi rata-rata kucing 250 ml/hari)
  const estimatedDays = currentVolume > 0 ? (currentVolume / 250).toFixed(1) : "0";

  return (
    <div className="device-card p-5 sm:p-6 flex flex-col justify-between group">
      {/* Top Light Blue Header Aura */}
      <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-sky-400 via-blue-500 to-sky-600" />

      {/* Card Header */}
      <div className="flex items-center justify-between pb-3.5 border-b border-sky-200/80">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-sky-500 via-sky-600 to-blue-700 text-white flex items-center justify-center shadow-md shadow-sky-500/25">
            <Droplets className="w-5 h-5 fill-white/20 stroke-[2.2]" />
          </div>
          <div>
            <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-1.5">
              Sisa Air Jerigen
            </h3>
            <p className="text-xs text-sky-800 font-semibold">Sensor Ultrasonik Reservoir</p>
          </div>
        </div>

        {/* Status Chip */}
        <span
          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border transition-colors shadow-2xs ${
            isLow
              ? "bg-rose-50 text-rose-700 border-rose-300"
              : "bg-sky-200/90 text-sky-950 border-sky-300"
          }`}
        >
          {isLow ? (
            <>
              <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
              Air Menipis
            </>
          ) : (
            <>
              <CheckCircle2 className="w-3.5 h-3.5 text-sky-600" />
              Tersedia Baik
            </>
          )}
        </span>
      </div>

      {/* Circular Progress Gauge with Light Blue SVG Gradient */}
      <div className="flex flex-col items-center justify-center my-4">
        <div className="relative" style={{ width: size, height: size }}>
          <svg
            className="w-full h-full transform -rotate-90 filter drop-shadow-sm"
            viewBox={`0 0 ${size} ${size}`}
          >
            <defs>
              {/* Light Blue / Sky Gradient */}
              <linearGradient id="skyGaugeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#38bdf8" />
                <stop offset="50%" stopColor="#0284c7" />
                <stop offset="100%" stopColor="#1d4ed8" />
              </linearGradient>

              {/* Rose Gradient for Low Water */}
              <linearGradient id="roseGaugeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#fb7185" />
                <stop offset="100%" stopColor="#e11d48" />
              </linearGradient>
            </defs>

            {/* Inner fill soft light blue circle */}
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius - strokeWidth / 2 - 3}
              fill="#e0f2fe"
            />

            {/* Background Track with light blue */}
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              stroke="#bae6fd"
              strokeWidth={strokeWidth}
              fill="transparent"
            />

            {/* Progress Stroke with Gradient */}
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              stroke={`url(#${isLow ? "roseGaugeGrad" : "skyGaugeGrad"})`}
              strokeWidth={strokeWidth}
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              className="transition-all duration-700 ease-out"
              fill="transparent"
            />
          </svg>

          {/* Centered Percentage & Volume Details */}
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center select-none pointer-events-none">
            <div className="w-8 h-8 rounded-full bg-sky-200 text-sky-700 flex items-center justify-center mb-1 shadow-2xs">
              <Waves className="w-4 h-4 text-sky-600" />
            </div>
            <div className="flex items-baseline justify-center">
              <span className="text-3xl font-black tracking-tight text-slate-900">
                {clampedPct}
              </span>
              <span className="text-base font-extrabold text-sky-700 ml-0.5">%</span>
            </div>
            <div className="mt-1 px-3 py-0.5 rounded-full bg-gradient-to-r from-sky-600 to-blue-700 text-white text-[11px] font-extrabold shadow-sm shadow-sky-600/30">
              {currentVolume.toLocaleString("id-ID")} ml
            </div>
          </div>
        </div>
      </div>

      {/* Footer Metrics with Light Blue styling */}
      {isLow ? (
        <div className="p-3.5 rounded-xl bg-rose-50/90 border border-rose-200 flex items-start gap-2.5">
          <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
          <p className="text-xs text-rose-800 leading-snug">
            <strong>Perhatian:</strong> Cadangan air jerigen kurang dari 20%. Disarankan mengisi ulang tangki dispenser sekarang.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-sky-200/80">
          <div className="p-3 rounded-xl bg-white/80 border border-sky-200 text-left">
            <span className="text-[11px] text-sky-800 font-semibold block">Kapasitas Jerigen</span>
            <span className="text-xs sm:text-sm font-extrabold text-slate-900 mt-0.5 block">{maxCapacityMl.toLocaleString("id-ID")} ml</span>
          </div>
          <div className="p-3 rounded-xl bg-sky-200/80 border border-sky-300 text-left">
            <span className="text-[11px] text-sky-950 font-bold block">Estimasi Waktu</span>
            <span className="text-xs sm:text-sm font-extrabold text-blue-900 mt-0.5 block">~{estimatedDays} Hari Kucing</span>
          </div>
        </div>
      )}
    </div>
  );
};
