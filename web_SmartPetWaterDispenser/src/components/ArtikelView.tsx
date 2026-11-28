"use client";

import React, { useState } from "react";
import {
  BookOpen,
  Cpu,
  GitBranch,
  Wrench,
  Download,
  ExternalLink,
  CheckCircle2,
  AlertTriangle,
  Zap,
  Droplets,
  BellRing,
  ShieldCheck,
  ZoomIn,
  ZoomOut,
  Maximize2,
  RotateCcw,
  X,
} from "lucide-react";

export const ArtikelView: React.FC = () => {
  const [zoomLevel, setZoomLevel] = useState<number>(100);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);

  const sections = [
    { id: "sec-abstrak", label: "1. Abstrak & Latar Belakang", icon: BookOpen },
    { id: "sec-hardware", label: "2. Hardware & Formula", icon: Cpu },
    { id: "sec-pompa", label: "3. Dual Pompa & Alarm", icon: Zap },
    { id: "sec-flowchart", label: "4. Flowchart ESP32", icon: GitBranch },
    { id: "sec-troubleshoot", label: "5. Troubleshooting", icon: Wrench },
  ];

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto pb-16 select-none">
      {/* 1. Header Banner / Hero Minimalis */}
      <div className="bg-gradient-to-r from-sky-600 via-sky-500 to-sky-600 rounded-3xl p-6 sm:p-8 text-white shadow-lg shadow-sky-900/10 border border-sky-400/30 relative overflow-hidden">
        <div className="relative z-10">
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight text-white mb-2 leading-tight">
            Dokumentasi & Artikel Rekayasa PurrFlow
          </h1>
          <p className="text-sm sm:text-base text-sky-100 max-w-3xl leading-relaxed font-medium">
            Pengembangan Sistem Smart Pet Water Dispenser Otomatis Berbasis ESP32, MQTT HiveMQ, Next.js, dan SQLite Lokal dengan Monitoring Ganda & Proteksi Kering.
          </p>
        </div>

        {/* Decorative Water Ripple background circles */}
        <div className="absolute -right-10 -bottom-10 w-64 h-64 rounded-full bg-white/5 pointer-events-none" />
        <div className="absolute right-20 -top-10 w-48 h-48 rounded-full bg-white/5 pointer-events-none" />
      </div>

      {/* 2. Sticky Daftar Isi Cepat (Quick Jump Pills) */}
      <div className="sticky top-2 z-20 bg-white/95 backdrop-blur-md p-2 rounded-2xl border border-slate-200/90 shadow-sm flex items-center gap-2 overflow-x-auto text-xs">
        <span className="text-[11px] font-extrabold text-slate-400 uppercase tracking-wider px-2 shrink-0">
          Daftar Isi:
        </span>
        {sections.map((sec) => {
          const Icon = sec.icon;
          return (
            <button
              key={sec.id}
              onClick={() => scrollToSection(sec.id)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-sky-50 hover:text-sky-700 text-slate-700 font-bold transition-all whitespace-nowrap cursor-pointer"
            >
              <Icon className="w-3.5 h-3.5 text-sky-500 shrink-0" />
              <span>{sec.label}</span>
            </button>
          );
        })}
      </div>

      {/* ======================================================== */}
      {/* BAGIAN 1: ABSTRAK & LATAR BELAKANG */}
      {/* ======================================================== */}
      <section id="sec-abstrak" className="scroll-mt-20 space-y-5">
        <div className="flex items-center gap-2 pb-2 border-b border-slate-200">
          <div className="w-8 h-8 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center font-black text-sm">
            1
          </div>
          <div>
            <h2 className="text-lg font-black text-slate-900 tracking-tight">
              Abstrak & Latar Belakang Proyek
            </h2>
            <p className="text-xs text-slate-500">
              Latar belakang permasalahan dehidrasi hewan dan solusi rekayasa PurrFlow
            </p>
          </div>
        </div>

        {/* Card Abstrak */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <h3 className="text-sm font-extrabold text-slate-800 mb-2 flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-sky-500" />
            Abstrak Eksekutif
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed text-justify mb-3">
            Kesehatan hewan peliharaan (kucing dan anjing) sangat dipengaruhi oleh asupan hidrasi harian yang bersih dan cukup. Masalah umum yang sering dialami pemilik adalah kelalaian mengisi ulang air, wadah air yang cepat kotor akibat genangan statis, serta sulitnya memantau sisa volume tangki tandon saat pemilik bepergian.
          </p>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed text-justify">
            <strong>PurrFlow</strong> dirancang sebagai solusi IoT terpadu dengan arsitektur dua wadah: <strong>Tangki Cadangan 9,26 L</strong> dengan sensor ultrasonik HY-SRF05 dan <strong>Mangkuk Minum Terbuka 300 ml</strong> dengan sensor resistif water level. Sistem mengoperasikan dua pompa celup terpisah (Pompa 1 Refill Otomatis & Pompa 2 Sirkulasi Air Mancur) dengan sistem alarm dwi-warna + buzzer saat tangki &le; 20%, serta terhubung ke web dashboard via MQTT HiveMQ dan SQLite lokal.
          </p>
        </div>

        {/* Grid Masalah vs Solusi */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-rose-50/60 border border-rose-200/80 rounded-2xl p-5">
            <h4 className="text-xs font-black text-rose-800 uppercase tracking-wider mb-2 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-600" />
              Permasalahan Nyata
            </h4>
            <ul className="text-xs text-rose-950 space-y-2 leading-relaxed">
              <li className="flex items-start gap-2">
                <span className="font-bold text-rose-500">&bull;</span>
                Kucing enggan minum dari mangkuk air statis yang berdebu dan kurang oksigen.
              </li>
              <li className="flex items-start gap-2">
                <span className="font-bold text-rose-500">&bull;</span>
                Mangkuk kecil 300 ml cepat surut sehingga sering terlambat diisi ulang.
              </li>
              <li className="flex items-start gap-2">
                <span className="font-bold text-rose-500">&bull;</span>
                Ketergantungan API cloud eksternal membuat sistem rentan gagal saat kuota API habis.
              </li>
            </ul>
          </div>

          <div className="bg-emerald-50/60 border border-emerald-200/80 rounded-2xl p-5">
            <h4 className="text-xs font-black text-emerald-800 uppercase tracking-wider mb-2 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              Solusi Rekayasa PurrFlow
            </h4>
            <ul className="text-xs text-emerald-950 space-y-2 leading-relaxed">
              <li className="flex items-start gap-2">
                <span className="font-bold text-emerald-600">&bull;</span>
                Pompa air mancur selalu aktif (*always-on*) memicu naluri minum kucing.
              </li>
              <li className="flex items-start gap-2">
                <span className="font-bold text-emerald-600">&bull;</span>
                Auto-refill otomatis saat mangkuk &le; 30% dengan proteksi anti-kering jika tangki kosong.
              </li>
              <li className="flex items-start gap-2">
                <span className="font-bold text-emerald-600">&bull;</span>
                Mandiri sepenuhnya menggunakan database SQLite lokal terintegrasi di Next.js.
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* ======================================================== */}
      {/* BAGIAN 2: HARDWARE & FORMULA FISIS */}
      {/* ======================================================== */}
      <section id="sec-hardware" className="scroll-mt-20 space-y-5">
        <div className="flex items-center gap-2 pb-2 border-b border-slate-200">
          <div className="w-8 h-8 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center font-black text-sm">
            2
          </div>
          <div>
            <h2 className="text-lg font-black text-slate-900 tracking-tight">
              Hardware, Pinout & Formula Fisis
            </h2>
            <p className="text-xs text-slate-500">
              Spesifikasi komponen elektronik dan perhitungan volume matematis
            </p>
          </div>
        </div>

        {/* Bill of Materials Table */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <h3 className="text-sm font-extrabold text-slate-800 mb-3 flex items-center gap-2">
            <Cpu className="w-4 h-4 text-sky-500" />
            Daftar Komponen Hardware (Bill of Materials)
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 bg-slate-50/60">
                  <th className="py-2.5 px-3 font-bold">Komponen</th>
                  <th className="py-2.5 px-3 font-bold">Model / Pin</th>
                  <th className="py-2.5 px-3 font-bold">Fungsi Fisis</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                <tr>
                  <td className="py-2.5 px-3 font-extrabold text-slate-900">ESP32 NodeMCU</td>
                  <td className="py-2.5 px-3 font-mono text-sky-600">DevKit V1 38-Pin</td>
                  <td className="py-2.5 px-3">Mikrokontroler, WiFi, klien MQTT & kontrol relay</td>
                </tr>
                <tr>
                  <td className="py-2.5 px-3 font-extrabold text-slate-900">Sensor Ultrasonik</td>
                  <td className="py-2.5 px-3 font-mono text-sky-600">HY-SRF05 (GPIO 21, 18)</td>
                  <td className="py-2.5 px-3">Ukur level ketinggian tangki cadangan 9,26 L tanpa kontak</td>
                </tr>
                <tr>
                  <td className="py-2.5 px-3 font-extrabold text-slate-900">Sensor Water Level</td>
                  <td className="py-2.5 px-3 font-mono text-sky-600">Resistif Merah (GPIO 34 ADC)</td>
                  <td className="py-2.5 px-3">Deteksi kedalaman air mangkuk minum (0 - 300 ml)</td>
                </tr>
                <tr>
                  <td className="py-2.5 px-3 font-extrabold text-slate-900">Relay Pompa 1 (Refill)</td>
                  <td className="py-2.5 px-3 font-mono text-sky-600">GPIO 27 (Active-LOW)</td>
                  <td className="py-2.5 px-3">Saklar elektrik pengisi air dari jerigen ke mangkuk</td>
                </tr>
                <tr>
                  <td className="py-2.5 px-3 font-extrabold text-slate-900">Relay Pompa 2 (Air Mancur)</td>
                  <td className="py-2.5 px-3 font-mono text-sky-600">GPIO 26 (Active-LOW)</td>
                  <td className="py-2.5 px-3">Penggerak sirkulasi air mancur (Default ON saat boot)</td>
                </tr>
                <tr>
                  <td className="py-2.5 px-3 font-extrabold text-slate-900">LED Dwi-Warna & Buzzer</td>
                  <td className="py-2.5 px-3 font-mono text-sky-600">GPIO 22, 23 & 25</td>
                  <td className="py-2.5 px-3">Alarm visual hijau/merah & nada peringatan tangki &le; 20%</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Formula Geometri Tangki */}
        <div className="bg-sky-50/70 border border-sky-200 rounded-2xl p-6">
          <h4 className="text-sm font-black text-sky-900 mb-2 flex items-center gap-2">
            <Droplets className="w-4 h-4 text-sky-600" />
            Formula Matematis Wadah Cadangan (Piramida Persegi Terpancung)
          </h4>
          <p className="text-xs text-sky-800 leading-relaxed mb-3">
            Wadah air besar memiliki dimensi: sisi dasar bawah <span className="font-mono font-bold">a = 19 cm</span>, sisi bibir atas <span className="font-mono font-bold">b = 22 cm</span>, dan tinggi <span className="font-mono font-bold">h = 22 cm</span>.
          </p>
          <div className="bg-white rounded-xl p-4 border border-sky-200/80 font-mono text-xs text-slate-800 shadow-2xs space-y-1">
            <div>V = (h / 3) &times; (a&sup2; + b&sup2; + a &times; b)</div>
            <div>V = (22 / 3) &times; (19&sup2; + 22&sup2; + 19 &times; 22)</div>
            <div>V = (22 / 3) &times; (361 + 484 + 418) = (22 / 3) &times; 1263 = <span className="font-bold text-sky-600">9.262 cm&sup3; &approx; 9,26 Liter</span></div>
          </div>
          <div className="mt-3 text-xs text-slate-600 flex items-center gap-3">
            <span><strong>Kalibrasi Sensor:</strong> Jarak 3 cm = 100% Penuh</span>
            <span>&bull;</span>
            <span>Jarak 22 cm = 0% Kosong</span>
          </div>
        </div>
      </section>

      {/* ======================================================== */}
      {/* BAGIAN 3: DUAL POMPA & SISTEM ALARM */}
      {/* ======================================================== */}
      <section id="sec-pompa" className="scroll-mt-20 space-y-5">
        <div className="flex items-center gap-2 pb-2 border-b border-slate-200">
          <div className="w-8 h-8 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center font-black text-sm">
            3
          </div>
          <div>
            <h2 className="text-lg font-black text-slate-900 tracking-tight">
              Logika Dual Pompa & Sistem Alarm Tangki
            </h2>
            <p className="text-xs text-slate-500">
              Pengaturan otomatisasi aktuator pompa dan ambang batas peringatan dini
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Pompa 1 Refill Card */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-black text-sky-600 uppercase tracking-wider">
                Aktuator 1 (GPIO 27)
              </span>
              <span className="px-2 py-0.5 rounded-md bg-sky-100 text-sky-700 font-bold text-[10px]">
                Auto-Refill Mangkuk
              </span>
            </div>
            <h4 className="text-base font-extrabold text-slate-800 mb-2">
              Pompa 1: Pengisi Mangkuk Otomatis
            </h4>
            <p className="text-xs text-slate-600 leading-relaxed mb-4">
              Mengalirkan air dari tandon jerigen ke mangkuk minum berdasarkan ambang batas sensor water level resistif:
            </p>
            <div className="space-y-2 text-xs">
              <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 font-medium">
                <strong>Otomatis ON:</strong> Saat air mangkuk &le; 30% dan air tangki cadangan &gt; 5%.
              </div>
              <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-900 font-medium">
                <strong>Otomatis OFF:</strong> Saat mangkuk &ge; 85% atau air tangki &le; 5% (proteksi kering).
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 font-medium">
                <strong>Manual Override:</strong> Dapat dinyalakan/dimatikan paksa kapan saja dari saklar web dashboard.
              </div>
            </div>
          </div>

          {/* Pompa 2 Air Mancur Card */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-black text-emerald-600 uppercase tracking-wider">
                Aktuator 2 (GPIO 26)
              </span>
              <span className="px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-700 font-bold text-[10px]">
                Default ALWAYS ON
              </span>
            </div>
            <h4 className="text-base font-extrabold text-slate-800 mb-2">
              Pompa 2: Sirkulasi Air Mancur
            </h4>
            <p className="text-xs text-slate-600 leading-relaxed mb-4">
              Menghasilkan aliran air mancur terus-menerus untuk merangsang naluri minum hewan dan menyaring kotoran mengapung:
            </p>
            <div className="space-y-2 text-xs">
              <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 font-medium">
                <strong>Status Saat Booting:</strong> Langsung menyala (Active-LOW: LOW) sejak detik pertama ESP32 aktif.
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 font-medium">
                <strong>Kendali Manual Web:</strong> Pengguna dapat mematikan atau menyalakan sewaktu-waktu melalui tombol toggle di dashboard.
              </div>
            </div>
          </div>
        </div>

        {/* Alarm Tangki Kritis Box */}
        <div className="bg-gradient-to-r from-amber-50 to-rose-50 border border-amber-200 rounded-2xl p-6">
          <h4 className="text-sm font-black text-slate-800 mb-3 flex items-center gap-2">
            <BellRing className="w-4 h-4 text-rose-600" />
            Logika Alarm Ambang Batas Tangki Cadangan (&le; 20%)
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="bg-white rounded-xl p-4 border border-rose-200 shadow-2xs">
              <div className="font-extrabold text-rose-700 text-sm mb-1.5 flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4" /> KONDISI KRITIS (&le; 20%)
              </div>
              <ul className="space-y-1 text-slate-700">
                <li>&bull; <strong>LED Merah (GPIO 23):</strong> MENYALA (HIGH)</li>
                <li>&bull; <strong>LED Hijau (GPIO 22):</strong> MATI (LOW)</li>
                <li>&bull; <strong>Buzzer Alarm (GPIO 25):</strong> BUNYI (HIGH)</li>
              </ul>
            </div>

            <div className="bg-white rounded-xl p-4 border border-emerald-200 shadow-2xs">
              <div className="font-extrabold text-emerald-700 text-sm mb-1.5 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" /> KONDISI AMAN (&gt; 20%)
              </div>
              <ul className="space-y-1 text-slate-700">
                <li>&bull; <strong>LED Hijau (GPIO 22):</strong> MENYALA (HIGH)</li>
                <li>&bull; <strong>LED Merah (GPIO 23):</strong> MATI (LOW)</li>
                <li>&bull; <strong>Buzzer Alarm (GPIO 25):</strong> MATI (LOW)</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ======================================================== */}
      {/* BAGIAN 4: FLOWCHART ESP32 */}
      {/* ======================================================== */}
      <section id="sec-flowchart" className="scroll-mt-20 space-y-5">
        <div className="flex items-center gap-2 pb-2 border-b border-slate-200">
          <div className="w-8 h-8 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center font-black text-sm">
            4
          </div>
          <div>
            <h2 className="text-lg font-black text-slate-900 tracking-tight">
              Diagram Alir (Flowchart) Logika ESP32
            </h2>
            <p className="text-xs text-slate-500">
              Visualisasi alur eksekusi void setup() dan void loop() mikrokontroler
            </p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          {/* Header Action Buttons */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pb-4 border-b border-slate-100">
            <div>
              <h3 className="text-sm font-extrabold text-slate-800 flex items-center gap-2">
                <GitBranch className="w-4 h-4 text-sky-500" />
                Diagram Alir Lengkap (Resolusi Penuh 1500 &times; 5200 px)
              </h3>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Gunakan kontrol di bawah untuk mengatur skala atau memperbesar layar penuh
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => setIsModalOpen(true)}
                className="px-3 py-1.5 rounded-lg bg-sky-50 hover:bg-sky-100 text-sky-700 border border-sky-200 font-bold text-xs flex items-center gap-1.5 transition cursor-pointer"
                title="Perbesar Layar Penuh"
              >
                <Maximize2 className="w-3.5 h-3.5" /> Layar Penuh
              </button>
              <a
                href="/Flowchart_ESP32_PurrFlow.png"
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1.5 rounded-lg bg-sky-500 hover:bg-sky-600 text-white font-bold text-xs flex items-center gap-1.5 transition"
              >
                <ExternalLink className="w-3.5 h-3.5" /> Buka Tab Baru
              </a>
              <a
                href="/Flowchart_ESP32_PurrFlow.png"
                download="Flowchart_ESP32_PurrFlow.png"
                className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs flex items-center gap-1.5 transition"
              >
                <Download className="w-3.5 h-3.5" /> Download PNG
              </a>
            </div>
          </div>

          {/* Interactive Zoom Control Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200 mb-4 text-xs">
            <div className="flex items-center gap-1.5 font-bold text-slate-700">
              <span className="text-slate-500 text-[11px] font-medium mr-1">Skala Tampilan:</span>
              <button
                onClick={() => setZoomLevel((prev) => Math.max(50, prev - 25))}
                className="p-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 shadow-2xs transition disabled:opacity-40 cursor-pointer"
                disabled={zoomLevel <= 50}
                title="Perkecil (-25%)"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <span className="px-2.5 py-1 rounded-md bg-white border border-slate-200 font-mono text-sky-700 font-extrabold shadow-2xs min-w-[54px] text-center">
                {zoomLevel}%
              </span>
              <button
                onClick={() => setZoomLevel((prev) => Math.min(200, prev + 25))}
                className="p-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 shadow-2xs transition disabled:opacity-40 cursor-pointer"
                disabled={zoomLevel >= 200}
                title="Perbesar (+25%)"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <button
                onClick={() => setZoomLevel(100)}
                className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-slate-600 font-bold text-[11px] shadow-2xs transition flex items-center gap-1 ml-1 cursor-pointer"
                title="Reset ke Ukuran Nyaman (100%)"
              >
                <RotateCcw className="w-3 h-3" /> Reset (100%)
              </button>
            </div>

            <div className="text-[11px] text-slate-500 font-medium hidden sm:block">
              💡 Gulir ke bawah di dalam kotak untuk membaca seluruh alur logika
            </div>
          </div>

          {/* Full High-Resolution Scrollable Canvas */}
          <div className="border border-slate-200 rounded-2xl bg-slate-100/50 p-4 sm:p-6 overflow-auto max-h-[750px] shadow-inner relative flex justify-center">
            <div
              style={{
                width: `${Math.round(zoomLevel * 9)}px`,
                maxWidth: "none",
                transition: "width 0.15s ease-out",
              }}
              className="shrink-0 flex justify-center"
            >
              <img
                src="/Flowchart_ESP32_PurrFlow.png"
                alt="Flowchart ESP32 PurrFlow Resolusi Penuh"
                className="w-full h-auto object-contain rounded-xl shadow-md border border-slate-200 bg-white cursor-zoom-in"
                onClick={() => setIsModalOpen(true)}
                title="Klik untuk memperbesar layar penuh"
              />
            </div>
          </div>
        </div>
      </section>

      {/* ======================================================== */}
      {/* BAGIAN 5: TROUBLESHOOTING & HASIL */}
      {/* ======================================================== */}
      <section id="sec-troubleshoot" className="scroll-mt-20 space-y-5">
        <div className="flex items-center gap-2 pb-2 border-b border-slate-200">
          <div className="w-8 h-8 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center font-black text-sm">
            5
          </div>
          <div>
            <h2 className="text-lg font-black text-slate-900 tracking-tight">
              Catatan Rekayasa & Pemecahan Masalah
            </h2>
            <p className="text-xs text-slate-500">
              Dokumentasi kendala teknis lapangan dan solusi pemecahannya
            </p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <h3 className="text-sm font-extrabold text-slate-800 mb-4 flex items-center gap-2">
            <Wrench className="w-4 h-4 text-sky-500" />
            Troubleshooting Log
          </h3>

          <div className="space-y-4">
            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50">
              <span className="text-xs font-bold text-slate-800 block mb-1">
                1. Masalah Relay Glitch saat Booting
              </span>
              <p className="text-xs text-slate-600 leading-relaxed">
                Modul relay active-low sempat menutup sesaat saat ESP32 pertama kali dinyalakan. Masalah diatasi dengan mengeksekusi <code className="bg-slate-200 px-1 py-0.5 rounded text-[11px]">digitalWrite(PIN, HIGH)</code> terlebih dahulu sebelum memanggil <code className="bg-slate-200 px-1 py-0.5 rounded text-[11px]">pinMode(PIN, OUTPUT)</code>.
              </p>
            </div>

            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50">
              <span className="text-xs font-bold text-slate-800 block mb-1">
                2. Fluktuasi ADC Sensor Air Akibat Riak Pompa
              </span>
              <p className="text-xs text-slate-600 leading-relaxed">
                Riak air dari pompa air mancur menyebabkan nilai ADC berguncang. Diterapkan filter rata-rata bergerak (*moving average*) 10 sampel dan jarak histeresis yang tegas: pompa baru aktif saat ADC &le; 1200 dan baru mati saat ADC &ge; 2000.
              </p>
            </div>

            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50">
              <span className="text-xs font-bold text-slate-800 block mb-1">
                3. Penguncian Concurrency Database SQLite (SQLITE_BUSY)
              </span>
              <p className="text-xs text-slate-600 leading-relaxed">
                Kompilasi multi-thread Next.js memicu lock database. Diatasi dengan mengaktifkan mode <code className="bg-slate-200 px-1 py-0.5 rounded text-[11px]">journal_mode = WAL</code>, menyetel <code className="bg-slate-200 px-1 py-0.5 rounded text-[11px]">busy_timeout = 10000 ms</code>, dan memuat koneksi secara *lazy on-demand*.
              </p>
            </div>
          </div>
        </div>

        {/* Peluang Pengembangan Non-Kamera */}
        <div className="bg-emerald-50/60 border border-emerald-200/80 rounded-2xl p-6">
          <h4 className="text-sm font-black text-emerald-900 mb-2 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            Peluang Pengembangan Masa Depan (Future Work Non-Kamera)
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-700 mt-3">
            <div className="bg-white p-3 rounded-xl border border-emerald-200">
              <strong>Modul Filtrasi Karbon & UVC:</strong> Menjaga kemurnian dan mensterilkan bakteri pada sirkulasi air mancur.
            </div>
            <div className="bg-white p-3 rounded-xl border border-emerald-200">
              <strong>Sensor Kekeruhan Air (Turbidity):</strong> Mengukur kekeruhan air mangkuk secara optik sebagai alarm penggantian air.
            </div>
            <div className="bg-white p-3 rounded-xl border border-emerald-200">
              <strong>Sensor Suhu Air (DS18B20):</strong> Menjaga temperatur air tetap sejuk dan segar.
            </div>
            <div className="bg-white p-3 rounded-xl border border-emerald-200">
              <strong>Notifikasi Telegram / WhatsApp Bot:</strong> Mengirimkan peringatan instan saat air tangki menipis.
            </div>
          </div>
        </div>
      </section>

      {/* Lightbox Modal Fullscreen Flowchart */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex flex-col items-center p-3 sm:p-6 overflow-hidden">
          <div className="w-full max-w-6xl flex items-center justify-between text-white py-2 px-3 mb-2">
            <span className="font-extrabold text-sm sm:text-base flex items-center gap-2">
              <GitBranch className="w-4 h-4 text-sky-400" />
              Flowchart ESP32 PurrFlow (Tampilan Layar Penuh)
            </span>
            <div className="flex items-center gap-2.5">
              <a
                href="/Flowchart_ESP32_PurrFlow.png"
                download="Flowchart_ESP32_PurrFlow.png"
                className="px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs flex items-center gap-1.5 transition"
              >
                <Download className="w-3.5 h-3.5" /> Unduh PNG
              </a>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg bg-white/20 hover:bg-white/30 text-white transition cursor-pointer"
                title="Tutup (Esc)"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="flex-1 w-full max-w-5xl overflow-auto bg-slate-900/60 rounded-2xl p-4 sm:p-6 flex justify-center border border-white/10 shadow-2xl">
            <img
              src="/Flowchart_ESP32_PurrFlow.png"
              alt="Flowchart ESP32 PurrFlow Layar Penuh"
              className="w-full max-w-4xl h-auto object-contain rounded-xl shadow-2xl bg-white"
            />
          </div>
        </div>
      )}
    </div>
  );
};
