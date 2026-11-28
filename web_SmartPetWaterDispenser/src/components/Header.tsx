"use client";

import React from "react";
import { MqttConnectionStatus } from "@/types/iot";
import { Database, Droplets, Clock, BookOpen, Layers } from "lucide-react";
import { isSupabaseConfigured } from "@/lib/supabase";

interface HeaderProps {
  mqttStatus: MqttConnectionStatus;
  lastUpdated?: string;
}

export const Header: React.FC<HeaderProps> = ({ mqttStatus, lastUpdated }) => {
  const isConnected = mqttStatus === "CONNECTED";
  const isConnecting = mqttStatus === "CONNECTING";

  return (
    <header className="sticky top-0 z-40 w-full mb-6 bg-sky-100/95 backdrop-blur-md border-b border-sky-200/90 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5">
        <div className="flex items-center justify-between gap-4">
          
          {/* Brand & LMS-Style Device Portal Identity */}
          <div className="flex items-center gap-3.5">
            {/* Logo Emblem LMS: Light Blue / Sky Gradient */}
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-sky-500 via-sky-600 to-blue-700 flex items-center justify-center text-white shadow-md shadow-sky-500/25">
              <Droplets className="w-5 h-5 fill-white/20 stroke-[2.2]" />
            </div>

            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-extrabold text-slate-900 tracking-tight leading-tight">
                  Smart Pet Water Dispenser
                </h1>
                <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold bg-sky-200 text-sky-900 border border-sky-300">
                  LMS Portal
                </span>
              </div>
              <p className="text-xs text-sky-800 font-semibold flex items-center gap-1.5 mt-0.5">
                <span>Dual-Pump Hydro Management System</span>
                <span className="text-sky-300">•</span>
                <span className="text-sky-700 hidden md:inline">Telemetry &amp; Database Connected</span>
              </p>
            </div>
          </div>

          {/* Right Status Controls LMS Style */}
          <div className="flex items-center gap-2.5">
            {/* Database SQLite Status */}
            <div className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/80 border border-sky-200 text-xs font-semibold text-sky-900 shadow-2xs">
              <Database className="w-3.5 h-3.5 text-emerald-600" />
              <span>Database:</span>
              <span className="text-emerald-700 font-extrabold">
                SQLite Active
              </span>
            </div>

            {/* MQTT Broker Status (LMS Blue Badge) */}
            <div
              className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold transition-all shadow-xs ${
                isConnected
                  ? "bg-sky-600 text-white shadow-sky-600/25"
                  : isConnecting
                  ? "bg-amber-500 text-white shadow-amber-500/25"
                  : "bg-rose-500 text-white shadow-rose-500/25"
              }`}
            >
              {isConnected
                ? "MQTT Online"
                : isConnecting
                ? "Menghubungkan..."
                : "Offline"}
            </div>

            {/* Sync Timestamp */}
            {lastUpdated && (
              <div className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/70 border border-sky-200 text-xs text-slate-600 font-medium">
                <Clock className="w-3.5 h-3.5 text-sky-500" />
                <span className="text-slate-500">Sync:</span>
                <span className="text-slate-800 font-semibold">{lastUpdated}</span>
              </div>
            )}
          </div>

        </div>
      </div>
    </header>
  );
};
