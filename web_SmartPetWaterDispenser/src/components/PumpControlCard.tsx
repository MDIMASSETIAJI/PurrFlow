"use client";

import React, { useState } from "react";
import { Sliders, Power, CheckCircle2, Info, Loader2, ArrowDownToLine, Sparkles } from "lucide-react";

interface PumpControlCardProps {
  pump1Status: "ON" | "OFF" | boolean;
  onTogglePump1: (newState: "ON" | "OFF") => void;
  topicPump1: string;

  pump2Status: "ON" | "OFF" | boolean;
  onTogglePump2: (newState: "ON" | "OFF") => void;
  topicPump2: string;
}

export const PumpControlCard: React.FC<PumpControlCardProps> = ({
  pump1Status,
  onTogglePump1,
  topicPump1,
  pump2Status,
  onTogglePump2,
  topicPump2,
}) => {
  const [pendingPump, setPendingPump] = useState<"1" | "2" | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const isPump1On = pump1Status === "ON" || pump1Status === true;
  const isPump2On = pump2Status === "ON" || pump2Status === true;

  const handleTogglePump1 = () => {
    setPendingPump("1");
    const targetState: "ON" | "OFF" = isPump1On ? "OFF" : "ON";
    onTogglePump1(targetState);
    setFeedback(`Perintah Pompa 1 '${targetState}' berhasil dipublikasikan`);

    setTimeout(() => setPendingPump(null), 300);
    setTimeout(() => setFeedback(null), 3500);
  };

  const handleTogglePump2 = () => {
    setPendingPump("2");
    const targetState: "ON" | "OFF" = isPump2On ? "OFF" : "ON";
    onTogglePump2(targetState);
    setFeedback(`Perintah Pompa 2 '${targetState}' berhasil dipublikasikan`);

    setTimeout(() => setPendingPump(null), 300);
    setTimeout(() => setFeedback(null), 3500);
  };

  return (
    <div className="device-card p-5 sm:p-6 flex flex-col justify-between group">
      {/* Top Light Blue Header Aura */}
      <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-sky-400 via-blue-500 to-sky-600" />

      {/* Card Header */}
      <div className="flex items-center justify-between pb-3.5 border-b border-sky-200/80">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-sky-500 via-sky-600 to-blue-700 text-white flex items-center justify-center shadow-md shadow-sky-500/25">
            <Sliders className="w-5 h-5 fill-white/20 stroke-[2.2]" />
          </div>
          <div>
            <h3 className="text-sm font-extrabold text-slate-900">
              Kontrol Aktuator Pompa
            </h3>
            <p className="text-xs text-sky-800 font-semibold">Kendali Dua Arah via MQTT Broker</p>
          </div>
        </div>

        <span className="text-xs px-3 py-1 rounded-full bg-sky-200/90 text-sky-950 border border-sky-300 font-bold shadow-2xs">
          Dual Channel
        </span>
      </div>

      {/* Interactive Pump Switches Grid */}
      <div className="space-y-3.5 my-3">
        
        {/* Tile Pompa 1: Pengisi Mangkuk */}
        <div
          className={`p-4 rounded-xl border transition-all duration-250 flex items-center justify-between ${
            isPump1On
              ? "bg-sky-200/80 border-2 border-sky-500 shadow-sm"
              : "bg-white/80 border border-sky-200"
          }`}
        >
          <div className="flex items-center gap-3.5">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${
                isPump1On
                  ? "bg-gradient-to-br from-sky-500 to-blue-700 text-white shadow-md shadow-sky-500/30"
                  : "bg-sky-100 text-sky-400 border border-sky-200 shadow-2xs"
              }`}
            >
              <ArrowDownToLine className={`w-5 h-5 ${isPump1On ? "animate-bounce" : ""}`} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-extrabold text-slate-900 block">
                  Pompa 1 (Pengisi Air)
                </span>
                <span
                  className={`text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider ${
                    isPump1On
                      ? "bg-sky-600 text-white shadow-2xs"
                      : "bg-slate-200 text-slate-600"
                  }`}
                >
                  {isPump1On ? "ON" : "OFF"}
                </span>
              </div>
              <span className="text-[11px] text-sky-800 font-medium block mt-0.5">
                Alirkan air jerigen menuju mangkuk
              </span>
            </div>
          </div>

          {/* Toggle Switch Pompa 1 */}
          <button
            type="button"
            role="switch"
            aria-checked={isPump1On}
            onClick={handleTogglePump1}
            disabled={pendingPump === "1"}
            className={`relative inline-flex h-8 w-14 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-sky-500 focus:ring-offset-1 ${
              isPump1On ? "bg-sky-600 shadow-inner" : "bg-slate-300"
            } ${pendingPump === "1" ? "opacity-75" : ""}`}
            title="Klik untuk menyalakan/mematikan Pompa 1"
          >
            <span
              className={`pointer-events-none inline-block h-7 w-7 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out flex items-center justify-center ${
                isPump1On ? "translate-x-6" : "translate-x-0"
              }`}
            >
              {pendingPump === "1" ? (
                <Loader2 className="w-3.5 h-3.5 text-sky-600 animate-spin" />
              ) : (
                <Power className={`w-3.5 h-3.5 ${isPump1On ? "text-sky-600" : "text-slate-400"}`} />
              )}
            </span>
          </button>
        </div>

        {/* Tile Pompa 2: Air Mancur Kucing */}
        <div
          className={`p-4 rounded-xl border transition-all duration-250 flex items-center justify-between ${
            isPump2On
              ? "bg-sky-200/80 border-2 border-sky-500 shadow-sm"
              : "bg-white/80 border border-sky-200"
          }`}
        >
          <div className="flex items-center gap-3.5">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${
                isPump2On
                  ? "bg-gradient-to-br from-sky-500 to-blue-700 text-white shadow-md shadow-sky-500/30"
                  : "bg-sky-100 text-sky-400 border border-sky-200 shadow-2xs"
              }`}
            >
              <Sparkles className={`w-5 h-5 ${isPump2On ? "text-white" : ""}`} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-extrabold text-slate-900 block">
                  Pompa 2 (Air Mancur)
                </span>
                <span
                  className={`text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider ${
                    isPump2On
                      ? "bg-sky-600 text-white shadow-2xs"
                      : "bg-slate-200 text-slate-600"
                  }`}
                >
                  {isPump2On ? "ON" : "OFF"}
                </span>
              </div>
              <span className="text-[11px] text-sky-800 font-medium block mt-0.5">
                Sirkulasi gemericik air mancur segar
              </span>
            </div>
          </div>

          {/* Toggle Switch Pompa 2 */}
          <button
            type="button"
            role="switch"
            aria-checked={isPump2On}
            onClick={handleTogglePump2}
            disabled={pendingPump === "2"}
            className={`relative inline-flex h-8 w-14 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-sky-500 focus:ring-offset-1 ${
              isPump2On ? "bg-sky-600 shadow-inner" : "bg-slate-300"
            } ${pendingPump === "2" ? "opacity-75" : ""}`}
            title="Klik untuk menyalakan/mematikan Pompa 2"
          >
            <span
              className={`pointer-events-none inline-block h-7 w-7 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out flex items-center justify-center ${
                isPump2On ? "translate-x-6" : "translate-x-0"
              }`}
            >
              {pendingPump === "2" ? (
                <Loader2 className="w-3.5 h-3.5 text-sky-600 animate-spin" />
              ) : (
                <Power className={`w-3.5 h-3.5 ${isPump2On ? "text-sky-600" : "text-slate-400"}`} />
              )}
            </span>
          </button>
        </div>

      </div>

      {/* Target Topic and Feedback */}
      <div className="pt-3 border-t border-sky-200/80 space-y-2">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between text-[11px] text-sky-800 gap-1">
          <span className="flex items-center gap-1 font-semibold">
            <Info className="w-3.5 h-3.5 text-sky-600" /> Topik Kontrol:
          </span>
          <div className="flex items-center gap-1.5 font-mono text-[10px]">
            <code className="bg-sky-200 text-sky-950 px-2 py-0.5 rounded border border-sky-300 font-bold">
              .../control/pump1
            </code>
            <span>&amp;</span>
            <code className="bg-sky-200 text-sky-950 px-2 py-0.5 rounded border border-sky-300 font-bold">
              .../control/pump2
            </code>
          </div>
        </div>

        {feedback && (
          <div className="p-2.5 rounded-xl bg-sky-200/90 border border-sky-300 text-xs font-bold text-sky-950 flex items-center gap-2 animate-fadeIn shadow-2xs">
            <CheckCircle2 className="w-4 h-4 text-sky-700 shrink-0" />
            <span>{feedback}</span>
          </div>
        )}
      </div>
    </div>
  );
};
