"use client";

import React, { useState } from "react";
import { Sliders, Send, ChevronDown, ChevronUp, Cpu, CheckCircle } from "lucide-react";
import { TelemetryData } from "@/types/iot";

interface QuickSimulationBarProps {
  currentTelemetry: TelemetryData;
  onUpdateLocal: (partial: Partial<TelemetryData>) => void;
  onPublishMqtt: (topic: string, message: string) => boolean;
  telemetryTopic: string;
}

export const QuickSimulationBar: React.FC<QuickSimulationBarProps> = ({
  currentTelemetry,
  onUpdateLocal,
  onPublishMqtt,
  telemetryTopic,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [volume, setVolume] = useState(currentTelemetry.volume_jerigen);
  const [mangkuk, setMangkuk] = useState(currentTelemetry.status_mangkuk);
  const [sendSuccess, setSendSuccess] = useState<string | null>(null);

  const handleApplyLocal = (newVol: number, newMangkuk: string) => {
    setVolume(newVol);
    setMangkuk(newMangkuk);
    onUpdateLocal({
      volume_jerigen: newVol,
      status_mangkuk: newMangkuk,
      volume_ml: Math.round((newVol / 100) * 2000),
    });
  };

  const handleBroadcastMqtt = () => {
    const payload = JSON.stringify({
      volume_jerigen: volume,
      volume_ml: Math.round((volume / 100) * 2000),
      status_mangkuk: mangkuk,
      pompa1: currentTelemetry.pompa1_status,
      pompa2: currentTelemetry.pompa2_status,
      timestamp: new Date().toISOString(),
    });

    const sent = onPublishMqtt(telemetryTopic, payload);
    if (sent) {
      setSendSuccess("Paket simulasi telemetri berhasil dikirim ke broker!");
    } else {
      handleApplyLocal(volume, mangkuk);
      setSendSuccess("MQTT offline, state lokal telah diperbarui di dashboard.");
    }

    setTimeout(() => setSendSuccess(null), 3000);
  };

  return (
    <div className="device-card p-4 sm:p-5 group">
      {/* Top Light Blue Aura */}
      <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-sky-400 via-blue-500 to-sky-600" />

      <div
        className="flex items-center justify-between cursor-pointer select-none"
        onClick={() => setIsOpen(!isOpen)}
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-sky-500 via-sky-600 to-blue-700 text-white flex items-center justify-center shadow-md shadow-sky-500/25">
            <Cpu className="w-5 h-5 fill-white/20 stroke-[2.2]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h4 className="text-sm font-extrabold text-slate-900">
                Pengujian Perangkat &amp; Simulator Telemetri
              </h4>
              <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-sky-200 text-sky-950 border border-sky-300 font-bold">
                Device Tools
              </span>
            </div>
            <p className="text-xs text-sky-800 font-semibold">
              Gunakan panel ini untuk menguji respon visual dashboard saat mikrokontroler belum terhubung
            </p>
          </div>
        </div>

        <button className="p-2 rounded-xl text-sky-700 hover:text-white hover:bg-sky-600 bg-white border border-sky-200 transition shadow-2xs">
          {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
      </div>

      {isOpen && (
        <div className="mt-4 pt-4 border-t border-sky-200/80 space-y-4 text-xs">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* Slider Jerigen */}
            <div className="p-3.5 rounded-xl bg-white/85 border border-sky-200 space-y-2">
              <div className="flex justify-between items-center text-slate-800">
                <span className="font-semibold">Simulasi Volume Air Jerigen:</span>
                <span className="font-black text-sky-700">
                  {volume}% ({Math.round((volume / 100) * 2000)} ml)
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={volume}
                onChange={(e) => handleApplyLocal(Number(e.target.value), mangkuk)}
                className="w-full accent-sky-600 cursor-pointer"
              />
              <div className="flex justify-between text-[11px] text-slate-400">
                <span className="cursor-pointer hover:text-rose-600" onClick={() => handleApplyLocal(10, mangkuk)}>
                  10% (Kritis)
                </span>
                <span className="cursor-pointer hover:text-amber-600" onClick={() => handleApplyLocal(20, mangkuk)}>
                  20% (Peringatan)
                </span>
                <span className="cursor-pointer hover:text-sky-600 font-bold" onClick={() => handleApplyLocal(85, mangkuk)}>
                  85% (Optimal)
                </span>
              </div>
            </div>

            {/* Selector Status Mangkuk */}
            <div className="p-3.5 rounded-xl bg-white/85 border border-sky-200 space-y-2">
              <span className="font-semibold text-slate-800 block">
                Simulasi Ketinggian Air Mangkuk:
              </span>
              <div className="grid grid-cols-4 gap-2 pt-0.5">
                {(["PENUH", "NORMAL", "RENDAH", "KOSONG"] as const).map((opt) => (
                  <button
                    key={opt}
                    onClick={() => handleApplyLocal(volume, opt)}
                    className={`py-1.5 px-2 rounded-xl text-xs font-bold border transition ${
                      mangkuk === opt
                        ? "bg-sky-600 text-white border-sky-600 shadow-sm"
                        : "bg-white text-slate-700 border-sky-200 hover:bg-sky-50"
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>

          </div>

          {/* Action Row */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
            <div className="text-slate-500 text-xs">
              Topik Telemetri: <code className="text-sky-900 bg-sky-200/90 px-1.5 py-0.5 rounded font-mono text-[11px] border border-sky-300 font-bold">{telemetryTopic}</code>
            </div>

            <button
              onClick={handleBroadcastMqtt}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-sky-600 to-blue-700 hover:from-sky-500 hover:to-blue-600 text-white text-xs font-extrabold shadow-md shadow-sky-600/25 transition active:scale-95"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Publish Paket ke Broker</span>
            </button>
          </div>

          {sendSuccess && (
            <div className="p-2.5 rounded-xl bg-sky-200/90 border border-sky-300 text-sky-950 text-xs font-bold flex items-center justify-center gap-1.5 shadow-2xs">
              <CheckCircle className="w-3.5 h-3.5 text-sky-700" />
              <span>{sendSuccess}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
