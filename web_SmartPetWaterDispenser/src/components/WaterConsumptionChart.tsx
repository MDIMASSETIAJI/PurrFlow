"use client";

import React, { useEffect, useState } from "react";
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
import { DailyWaterStat } from "@/types/iot";
import { BarChart2, Calendar, RefreshCw } from "lucide-react";

interface WaterConsumptionChartProps {
  data: DailyWaterStat[];
  onRefresh?: () => void;
  isLoading?: boolean;
}

// Custom Tooltip component bernuansa Biru Muda
const CustomTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-white p-3 rounded-xl border border-sky-200 shadow-xl text-xs">
        <div className="flex items-center gap-1.5 text-sky-800 font-semibold mb-1">
          <Calendar className="w-3.5 h-3.5 text-sky-600" />
          <span>{data.hari}, {data.tanggal}</span>
        </div>
        <div className="flex items-baseline gap-1">
          <span className="text-slate-600 font-medium">Total Minum:</span>
          <span className="text-sm font-black text-sky-700">
            {payload[0].value} ml
          </span>
        </div>
        <p className="text-[10px] text-slate-400 mt-1">Data tersimpan di tabel Supabase</p>
      </div>
    );
  }
  return null;
};

export const WaterConsumptionChart: React.FC<WaterConsumptionChartProps> = ({
  data,
  onRefresh,
  isLoading = false,
}) => {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const totalWeekly = data.reduce((acc, curr) => acc + (curr.konsumsi_ml || 0), 0);
  const avgDaily = data.length > 0 ? Math.round(totalWeekly / data.length) : 0;
  const maxConsumption = Math.max(...data.map((d) => d.konsumsi_ml || 0), 0);

  return (
    <div className="device-card p-5 sm:p-6 flex flex-col justify-between group">
      {/* Top Light Blue Aura */}
      <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-sky-400 via-blue-500 to-sky-600" />

      {/* Card Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-3.5 border-b border-sky-200/80 mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-sky-500 via-sky-600 to-blue-700 text-white flex items-center justify-center shadow-md shadow-sky-500/25">
            <BarChart2 className="w-5 h-5 fill-white/20 stroke-[2.2]" />
          </div>
          <div>
            <h3 className="text-sm font-extrabold text-slate-900">
              Konsumsi Air Harian (ml)
            </h3>
            <p className="text-xs text-sky-800 font-semibold">Statistik Minum 7 Hari Terakhir</p>
          </div>
        </div>

        {/* Quick Summary Badges with Light Blue Accents */}
        <div className="flex items-center gap-2">
          <div className="px-3 py-1.5 rounded-xl bg-white/90 border border-sky-200 text-right shadow-2xs">
            <span className="block text-[10px] text-sky-800 font-semibold">Rata-rata/Hari</span>
            <span className="text-xs sm:text-sm font-extrabold text-slate-900">{avgDaily} ml</span>
          </div>
          <div className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-sky-600 to-blue-700 text-white text-right shadow-sm shadow-sky-600/25">
            <span className="block text-[10px] text-sky-100 font-semibold">Total 7 Hari</span>
            <span className="text-xs sm:text-sm font-black text-white">{totalWeekly} ml</span>
          </div>
          {onRefresh && (
            <button
              onClick={onRefresh}
              disabled={isLoading}
              title="Perbarui data dari Supabase"
              className="p-2.5 rounded-xl text-sky-700 hover:text-white hover:bg-sky-600 bg-white border border-sky-200 transition active:scale-95 shadow-2xs"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? "animate-spin text-sky-600" : ""}`} />
            </button>
          )}
        </div>
      </div>

      {/* Chart Canvas */}
      <div className="w-full h-64 my-1 flex items-center justify-center">
        {mounted ? (
          data.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={data}
                margin={{ top: 15, right: 10, left: -20, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#e2e8f0"
                  vertical={false}
                />

                <XAxis
                  dataKey="hari"
                  stroke="#475569"
                  tick={{ fill: "#334155", fontSize: 12, fontWeight: 700 }}
                  axisLine={{ stroke: "#cbd5e1" }}
                  tickLine={false}
                />

                <YAxis
                  stroke="#475569"
                  tick={{ fill: "#64748b", fontSize: 11 }}
                  axisLine={{ stroke: "#cbd5e1" }}
                  tickLine={false}
                  unit=" ml"
                />

                <Tooltip
                  content={<CustomTooltip />}
                  cursor={{ fill: "rgba(14, 165, 233, 0.1)" }}
                />

                <Bar
                  dataKey="konsumsi_ml"
                  radius={[6, 6, 0, 0]}
                  animationDuration={800}
                >
                  {data.map((entry, index) => {
                    const isHighest = entry.konsumsi_ml === maxConsumption && maxConsumption > 0;
                    return (
                      <Cell
                        key={`cell-${index}`}
                        fill={isHighest ? "#1d4ed8" : "#0284c7"}
                      />
                    );
                  })}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="text-center p-6 text-slate-400 text-xs">
              <BarChart2 className="w-8 h-8 text-sky-300 mx-auto mb-2" />
              <p className="font-bold text-slate-700">Belum Ada Data Riwayat Minum</p>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Grafik akan terisi secara otomatis ketika sensor mendeteksi aktivitas minum kucing.
              </p>
            </div>
          )
        ) : (
          <div className="text-xs text-slate-400">
            Memuat grafik...
          </div>
        )}
      </div>

      {/* Legend & Guide */}
      <div className="pt-3 border-t border-sky-200/80 flex items-center justify-between text-xs text-slate-600">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 font-medium">
            <span className="w-2.5 h-2.5 rounded-sm bg-sky-600" />
            <span>Konsumsi Normal</span>
          </div>
          <div className="flex items-center gap-1.5 font-bold text-blue-900">
            <span className="w-2.5 h-2.5 rounded-sm bg-blue-700" />
            <span>Puncak Minum</span>
          </div>
        </div>
        <span className="text-[11px] text-sky-900 font-bold hidden sm:inline">
          Kebutuhan Hidrasi Kucing Sehat: ~200 - 300 ml/hari
        </span>
      </div>
    </div>
  );
};
