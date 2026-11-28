"use client";

import React, { useState } from "react";
import { Bell, Volume2, AlertCircle, CheckCircle, Sliders, Play, Send, Save, Check } from "lucide-react";
import { TelemetryData } from "@/types/iot";

interface SistemAlatViewProps {
  telemetry: TelemetryData;
  onTogglePump1: (newState: "ON" | "OFF") => void;
  onTogglePump2?: (newState: "ON" | "OFF") => void;
  onUpdateLocal: (partial: Partial<TelemetryData>) => void;
  onPublishMqtt: (topic: string, message: string) => boolean;
  telemetryTopic: string;
  onNavigateDashboard?: () => void;
}

export const SistemAlatView: React.FC<SistemAlatViewProps> = ({
  telemetry,
  onTogglePump1,
  onTogglePump2,
  onUpdateLocal,
  onPublishMqtt,
  telemetryTopic,
  onNavigateDashboard,
}) => {
  const [buzzerPlaying, setBuzzerPlaying] = useState(false);
  const [buzzerNotice, setBuzzerNotice] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const isPump1On = telemetry.pompa1_status === "ON" || telemetry.pompa1_status === true;
  const isPump2On = telemetry.pompa2_status === "ON" || telemetry.pompa2_status === true || telemetry.pompa2_status === undefined;

  // Menyimpan data simulasi slider ke Dashboard & Database
  const handleSaveToDashboard = async () => {
    setIsSaving(true);
    setSaveSuccess(false);

    const pMangkuk = telemetry.persen_mangkuk ?? 85;
    const mMl = telemetry.mangkuk_ml ?? Math.round((pMangkuk / 100) * 300);

    const payload = {
      volume_jerigen: telemetry.volume_jerigen,
      volume_ml: telemetry.volume_ml ?? Math.round((telemetry.volume_jerigen / 100) * 9262),
      persen_mangkuk: pMangkuk,
      mangkuk_ml: mMl,
      status_mangkuk: telemetry.status_mangkuk || "AMAN",
      pompa1: isPump1On ? "ON" : "OFF",
      pompa2: isPump2On ? "ON" : "OFF",
      pompa: isPump1On ? "ON" : "OFF",
    };

    try {
      // 1. Simpan ke database MySQL XAMPP & memori lokal melalui API
      await fetch("/api/telemetry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      // 2. Broadcast ke broker MQTT HiveMQ agar semua subscriber sinkron
      onPublishMqtt(telemetryTopic, JSON.stringify(payload));

      // 3. Perbarui state lokal dashboard secara instan
      onUpdateLocal({
        ...payload,
        last_updated: new Date().toLocaleTimeString("id-ID"),
      });

      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 4000);
    } catch (err) {
      console.error("Gagal menyimpan ke dashboard:", err);
    } finally {
      setIsSaving(false);
    }
  };

  // Sound generator web audio API for "Test Beep"
  const handleTestBuzzer = () => {
    setBuzzerPlaying(true);
    setBuzzerNotice("Buzzer berbunyi (Test Beep 1.5 kHz)");

    // Kirim sinyal MQTT ke ESP32 fisik (GPIO 14 Buzzer)
    onPublishMqtt("purrflow/petwater/control/buzzer", "BEEP");

    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(1500, audioCtx.currentTime); // 1.5 kHz buzzer beep

      gain.gain.setValueAtTime(0.15, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.35);

      osc.connect(gain);
      gain.connect(audioCtx.destination);

      osc.start();
      osc.stop(audioCtx.currentTime + 0.35);
    } catch (e) {
      console.log("AudioContext fallback:", e);
    }

    setTimeout(() => {
      setBuzzerPlaying(false);
      setBuzzerNotice(null);
    }, 2000);
  };

  return (
    <div className="space-y-6">
      
      {/* Top Grid: Sistem & Alat + Kontrol Pengujian Alat + Monitor Indikator LED */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Card 1: Sistem & Alat (LED Status & Waveform) */}
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-6 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-800 mb-4">
              Sistem &amp; Alat
            </h3>

            <div className="flex items-center gap-6 mb-4">
              {/* LED Hijau GPIO 22 */}
              <div className="text-center">
                <div className="w-12 h-12 rounded-full bg-emerald-400 shadow-md shadow-emerald-400/50 flex items-center justify-center mx-auto mb-1.5 border-2 border-emerald-500">
                  <span className="w-4 h-4 rounded-full bg-white/70" />
                </div>
                <span className="text-[11px] font-bold text-slate-700 block">
                  LED Hijau
                </span>
                <span className="text-[10px] text-slate-400">
                  (GPIO 22) Status
                </span>
              </div>

              {/* LED Merah GPIO 23 */}
              <div className="text-center">
                <div className={`w-12 h-12 rounded-full shadow-md flex items-center justify-center mx-auto mb-1.5 border-2 ${
                  telemetry.volume_jerigen <= 20
                    ? "bg-rose-500 border-rose-600 shadow-rose-500/50"
                    : "bg-rose-200 border-rose-300 shadow-rose-300/30"
                }`}>
                  <span className="w-4 h-4 rounded-full bg-white/70" />
                </div>
                <span className="text-[11px] font-bold text-slate-700 block">
                  LED Merah
                </span>
                <span className="text-[10px] text-slate-400">
                  (GPIO 23)
                </span>
              </div>
            </div>

            {/* Status Pompa 1 Refill (GPIO 27) & Pompa 2 Air Mancur (GPIO 26) */}
            <div className="pt-2 space-y-2">
              <div>
                <span className="text-[11px] font-semibold text-slate-500 block mb-1">
                  Status Pompa 1 Refill (GPIO 27)
                </span>
                <div className={`p-2 rounded-xl text-center border font-bold text-xs transition ${
                  isPump1On
                    ? "bg-emerald-50 text-emerald-700 border-emerald-200 shadow-2xs"
                    : "bg-slate-50 text-slate-500 border-slate-200"
                }`}>
                  {isPump1On ? "⚡ Mengalirkan Air (ON)" : "💤 Siaga / Standby (OFF)"}
                </div>
              </div>

              <div>
                <span className="text-[11px] font-semibold text-slate-500 block mb-1">
                  Status Pompa 2 Air Mancur (GPIO 26)
                </span>
                <div className={`p-2 rounded-xl text-center border font-bold text-xs transition ${
                  isPump2On
                    ? "bg-sky-50 text-sky-700 border-sky-200 shadow-2xs"
                    : "bg-slate-50 text-slate-500 border-slate-200"
                }`}>
                  {isPump2On ? "⛲ Air Mancur Menyala (ON)" : "🛑 Pompa Mancur Mati (OFF)"}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Card 2: Kontrol Pengujian Alat (Override Pompa & Test Beep) */}
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-6 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-800 mb-4">
              Kontrol Pengujian Alat
            </h3>

            {/* Override Pompa Refill */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <span className="text-xs font-bold text-slate-800 block">
                  Override Pompa 1 (Refill)
                </span>
                <span className="text-[11px] text-slate-400">
                  GPIO 27: {isPump1On ? "AKTIF (ON)" : "STANDBY"}
                </span>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={isPump1On}
                onClick={() => onTogglePump1(isPump1On ? "OFF" : "ON")}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                  isPump1On ? "bg-emerald-500" : "bg-slate-300"
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                    isPump1On ? "translate-x-5" : "translate-x-0"
                  }`}
                />
              </button>
            </div>

            {/* Override Pompa 2 (Air Mancur) */}
            <div className="flex items-center justify-between py-3 border-b border-slate-100">
              <div>
                <span className="text-xs font-bold text-slate-800 block">
                  Override Pompa 2 (Air Mancur)
                </span>
                <span className="text-[11px] text-slate-400">
                  GPIO 26: {isPump2On ? "AKTIF (ON - Selalu Menyala)" : "NONAKTIF (OFF)"}
                </span>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={isPump2On}
                onClick={() => onTogglePump2 && onTogglePump2(isPump2On ? "OFF" : "ON")}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                  isPump2On ? "bg-sky-500" : "bg-slate-300"
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                    isPump2On ? "translate-x-5" : "translate-x-0"
                  }`}
                />
              </button>
            </div>

            {/* Uji Coba Alarm Buzzer Button (Pink/Red Pill Button persis di referensi) */}
            <div className="pt-4 space-y-2">
              <button
                onClick={handleTestBuzzer}
                disabled={buzzerPlaying}
                className="w-full py-2.5 px-4 rounded-xl bg-rose-100 hover:bg-rose-200 text-rose-700 text-xs font-bold border border-rose-200 transition active:scale-95 flex items-center justify-center gap-2 shadow-2xs"
              >
                <Volume2 className={`w-4 h-4 ${buzzerPlaying ? "animate-bounce text-rose-600" : ""}`} />
                <span>Uji Coba Alarm Buzzer (GPIO 25) Test Beep</span>
              </button>

              {buzzerNotice && (
                <div className="p-2 rounded-xl bg-rose-50 border border-rose-200 text-[11px] text-rose-800 text-center font-semibold animate-fadeIn">
                  {buzzerNotice}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Card 3: Monitor Indikator LED & Alarm (Sesuai Referensi) */}
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-6 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-800 mb-4">
              Monitor Indikator LED &amp; Alarm
            </h3>

            <div className="flex items-center justify-around py-2">
              {/* LED Hijau Info */}
              {(() => {
                const isJerigenKritis = (telemetry.volume_jerigen ?? 0) <= 20;
                const isHijauOn = !isJerigenKritis;
                const isMerahOn = isJerigenKritis;

                return (
                  <>
                    <div className="text-center">
                      <div className={`w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-2 border-2 transition-all ${
                        isHijauOn 
                          ? "bg-emerald-400 shadow-md shadow-emerald-400/50 border-emerald-500" 
                          : "bg-slate-200 shadow-xs border-slate-300 opacity-60"
                      }`}>
                        <span className={`w-3.5 h-3.5 rounded-full ${isHijauOn ? "bg-white/80" : "bg-white/30"}`} />
                      </div>
                      <span className="text-xs font-bold text-slate-800 block">
                        LED Hijau
                      </span>
                      <span className="text-[10px] text-slate-500 block">
                        (GPIO 22)
                      </span>
                      <span className={`text-[10px] font-semibold block mt-0.5 ${isHijauOn ? "text-emerald-600 font-bold" : "text-slate-400"}`}>
                        {isHijauOn ? "Menyala (> 20%)" : "Mati (Kritis)"}
                      </span>
                    </div>

                    {/* LED Merah Info */}
                    <div className="text-center">
                      <div className={`w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-2 border-2 transition-all ${
                        isMerahOn 
                          ? "bg-rose-500 shadow-md shadow-rose-500/50 border-rose-600 animate-pulse" 
                          : "bg-slate-200 shadow-xs border-slate-300 opacity-60"
                      }`}>
                        <span className={`w-3.5 h-3.5 rounded-full ${isMerahOn ? "bg-white/90" : "bg-white/30"}`} />
                      </div>
                      <span className="text-xs font-bold text-slate-800 block">
                        LED Merah
                      </span>
                      <span className="text-[10px] text-slate-500 block">
                        (GPIO 23)
                      </span>
                      <span className={`text-[10px] font-semibold block mt-0.5 ${isMerahOn ? "text-rose-600 font-bold" : "text-slate-400"}`}>
                        {isMerahOn ? "Menyala (<= 20%)" : "Mati (Aman)"}
                      </span>
                    </div>
                  </>
                );
              })()}
            </div>
          </div>

          <p className="text-[11px] text-slate-400 border-t border-slate-100 pt-3">
            Air &gt; 20%: Hanya LED Hijau ON. Air &le; 20%: Hanya LED Merah ON + Buzzer (GPIO 25) Alarm Berbunyi.
          </p>
        </div>

      </div>

      {/* Simulator Pengujian Nilai Sensor Cepat */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h4 className="text-sm font-bold text-slate-800">
              Simulator Hardware Test
            </h4>
            <p className="text-xs text-slate-400">
              Gunakan slider ini untuk menyimulasikan respon instrumen saat ESP32 offline
            </p>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-sky-100 text-sky-800 font-bold text-xs border border-sky-200">
            Testing Tool
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
          {/* Slider Volume */}
          <div className="space-y-2">
            <div className="flex justify-between font-bold text-slate-700">
              <span>Simulasi Sensor Ultrasonik SRF05 (Wadah 9,3 Liter):</span>
              <span className="text-sky-600 font-extrabold">
                {telemetry.volume_jerigen}% ({((telemetry.volume_ml ?? Math.round((telemetry.volume_jerigen / 100) * 9262)) / 1000).toFixed(1)} L / 9.3 L)
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={telemetry.volume_jerigen}
              onChange={(e) => {
                const val = Number(e.target.value);
                onUpdateLocal({
                  volume_jerigen: val,
                  volume_ml: Math.round((val / 100) * 9262),
                });
              }}
              className="w-full accent-sky-500 cursor-pointer"
            />
            <div className="flex justify-between text-[11px] text-slate-400">
              <span className="cursor-pointer hover:text-rose-600 font-semibold" onClick={() => onUpdateLocal({ volume_jerigen: 10, volume_ml: 926 })}>10% (0.9 L Kritis)</span>
              <span className="cursor-pointer hover:text-amber-600 font-semibold" onClick={() => onUpdateLocal({ volume_jerigen: 20, volume_ml: 1852 })}>20% (1.9 L Peringatan)</span>
              <span className="cursor-pointer hover:text-emerald-600 font-bold" onClick={() => onUpdateLocal({ volume_jerigen: 85, volume_ml: 7873 })}>85% (7.9 L Optimal)</span>
            </div>
          </div>

          {/* Slider & Tombol Mangkuk (Berdasarkan Sensor Water Level Merah 0 - 300 ml) */}
          <div className="space-y-2">
            <div className="flex justify-between font-bold text-slate-700">
              <span>Simulasi Sensor Water Level Merah (Mangkuk):</span>
              <span className="text-emerald-600 font-extrabold">
                {telemetry.mangkuk_ml ?? Math.round(((telemetry.persen_mangkuk ?? 85) / 100) * 300)} ml / 300 ml (
                {(telemetry.mangkuk_ml ?? Math.round(((telemetry.persen_mangkuk ?? 85) / 100) * 300)) < 12
                  ? "Kering"
                  : (telemetry.mangkuk_ml ?? Math.round(((telemetry.persen_mangkuk ?? 85) / 100) * 300)) < 144
                  ? "Air Rendah"
                  : (telemetry.mangkuk_ml ?? Math.round(((telemetry.persen_mangkuk ?? 85) / 100) * 300)) < 240
                  ? "Air Sedang"
                  : "Air Penuh"}
                )
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="300"
              value={telemetry.mangkuk_ml ?? Math.round(((telemetry.persen_mangkuk ?? 85) / 100) * 300)}
              onChange={(e) => {
                const mlVal = Number(e.target.value);
                const pct = Math.round((mlVal / 300) * 100);
                const rawADC = Math.round((mlVal / 300) * 2500);
                let st = "PENUH";
                if (rawADC < 100) {
                  st = "KERING";
                } else if (rawADC < 1200) {
                  st = "RENDAH";
                } else if (rawADC < 2000) {
                  st = "SEDANG";
                } else {
                  st = "PENUH";
                }
                onUpdateLocal({
                  mangkuk_ml: mlVal,
                  persen_mangkuk: pct,
                  status_mangkuk: st,
                });
              }}
              className="w-full accent-emerald-500 cursor-pointer"
            />
            {/* Indikator Ambang Batas Sensor Water Level Merah */}
            <div className="flex justify-between text-[11px] text-slate-400">
              <span
                className="cursor-pointer hover:text-rose-600 font-semibold"
                onClick={() => onUpdateLocal({ mangkuk_ml: 0, persen_mangkuk: 0, status_mangkuk: "KERING" })}
              >
                0 ml (Kering)
              </span>
              <span
                className="cursor-pointer hover:text-amber-600 font-semibold"
                onClick={() => onUpdateLocal({ mangkuk_ml: 75, persen_mangkuk: 25, status_mangkuk: "RENDAH" })}
              >
                75 ml (Air Rendah)
              </span>
              <span
                className="cursor-pointer hover:text-sky-600 font-semibold"
                onClick={() => onUpdateLocal({ mangkuk_ml: 195, persen_mangkuk: 65, status_mangkuk: "SEDANG" })}
              >
                195 ml (Air Sedang)
              </span>
              <span
                className="cursor-pointer hover:text-emerald-600 font-bold"
                onClick={() => onUpdateLocal({ mangkuk_ml: 270, persen_mangkuk: 90, status_mangkuk: "PENUH" })}
              >
                270 ml (Air Penuh)
              </span>
            </div>

            {/* Tombol Preset Cepat */}
            <div className="grid grid-cols-4 gap-2">
              {[
                { label: "PENUH (270 ml)", opt: "PENUH", altOpt: "AMAN", pct: 90, ml: 270 },
                { label: "SEDANG (195 ml)", opt: "SEDANG", altOpt: "NORMAL", pct: 65, ml: 195 },
                { label: "RENDAH (75 ml)", opt: "RENDAH", altOpt: "RENDAH", pct: 25, ml: 75 },
                { label: "KERING (0 ml)", opt: "KERING", altOpt: "KOSONG", pct: 0, ml: 0 },
              ].map(({ label, opt, altOpt, pct, ml }) => {
                const currentStatus = telemetry.status_mangkuk?.toUpperCase() || "";
                const isActive = currentStatus === opt || currentStatus === altOpt;
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => onUpdateLocal({ status_mangkuk: opt, persen_mangkuk: pct, mangkuk_ml: ml })}
                    className={`py-2 rounded-xl text-[11px] font-bold border transition cursor-pointer ${
                      isActive
                        ? "bg-emerald-500 text-white border-emerald-500 shadow-xs"
                        : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Tombol Simpan ke Dashboard & Database */}
        <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="text-xs">
            {saveSuccess ? (
              <span className="inline-flex items-center gap-1.5 text-emerald-600 font-bold animate-fadeIn">
                <CheckCircle className="w-4 h-4 text-emerald-500" />
                Data sensor berhasil disimpan dan langsung aktif di Dashboard!
              </span>
            ) : (
              <span className="text-slate-400">
                Tekan tombol Simpan agar nilai slider ini tersimpan ke database &amp; tampil di Dashboard.
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            {onNavigateDashboard && (
              <button
                type="button"
                onClick={onNavigateDashboard}
                className="flex-1 sm:flex-none px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition"
              >
                Buka Dashboard
              </button>
            )}

            <button
              type="button"
              onClick={handleSaveToDashboard}
              disabled={isSaving}
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md shadow-emerald-500/20 transition active:scale-95 disabled:opacity-50 cursor-pointer"
            >
              {isSaving ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Menyimpan...</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>Simpan ke Dashboard</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

    </div>
  );
};

