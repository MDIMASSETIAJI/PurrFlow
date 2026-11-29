"use client";

import React, { useState } from "react";
import {
  Download,
  ExternalLink,
  Maximize2,
  X,
  ZoomIn,
  ZoomOut,
  RotateCcw,
} from "lucide-react";

export const ArtikelView: React.FC = () => {
  const [zoomLevel, setZoomLevel] = useState<number>(100);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);

  return (
    <article className="max-w-4xl mx-auto bg-white rounded-[28px] border border-slate-200/90 shadow-xl shadow-slate-900/10 hover:shadow-2xl hover:shadow-slate-900/15 transition-all duration-300 p-6 sm:p-10 lg:p-14 text-slate-800 leading-relaxed font-sans">
      {/* 1. Header Artikel */}
      <header className="pb-6 border-b border-slate-200">
        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 tracking-tight leading-tight">
          Smart Pet Water Dispenser
        </h1>
      </header>

      {/* 2. Isi Artikel */}
      <div className="divide-y divide-slate-100 space-y-10">
        
        {/* ======================================================== */}
        {/* BAB 1: ABSTRAK */}
        {/* ======================================================== */}
        <section className="pt-8 space-y-4">
          <h2 className="text-lg font-black text-slate-900 tracking-tight uppercase">
            1. Abstrak
          </h2>
          
          <div className="border-l-4 border-sky-500 pl-4 py-1 italic text-slate-600 text-sm leading-relaxed text-justify bg-sky-50/30 rounded-r-xl">
            Kesehatan hewan peliharaan (kucing dan anjing) sangat bergantung pada asupan hidrasi harian yang cukup dan higienis. Kendala klasik yang dihadapi pemilik adalah kelalaian mengisi ulang air, wadah air yang kotor akibat genangan statis, serta ketiadaan pemantauan sisa volume tangki cadangan saat pemilik bepergian. Proyek <strong>PurrFlow</strong> dikembangkan sebagai solusi otomasi dispenser air terpadu dengan arsitektur dua wadah: Tangki Cadangan berkapasitas 9,26 L dan Mangkuk Minum 576 ml. Sistem mengintegrasikan mikrokontroler ESP32, dual pompa celup 5V (otomasi refill dan sirkulasi air mancur), sistem alarm fisik (LED dwi-warna & buzzer) pada level kritis &le; 20%, protokol komunikasi MQTT HiveMQ, serta antarmuka web Next.js dengan penyimpanan data lokal SQLite.
          </div>
        </section>

        {/* ======================================================== */}
        {/* BAB 2: LATAR BELAKANG & IDENTIFIKASI MASALAH */}
        {/* ======================================================== */}
        <section className="pt-8 space-y-4">
          <h2 className="text-lg font-black text-slate-900 tracking-tight uppercase">
            2. Latar Belakang & Permasalahan
          </h2>

          <p className="text-sm text-slate-700 text-justify">
            Hewan peliharaan, khususnya kucing rumahan (*Felis catus*), memiliki sensitivitas tinggi terhadap kesegaran air. Secara naluriah, kucing enggan meminum air yang tergenang statis karena rentan terkontaminasi debu dan bakteri. Selain itu, mangkuk minum terbuka standar umumnya hanya berkapasitas 200 hingga 300 ml, sehingga air cepat surut dan habis jika pemilik sedang bekerja atau bepergian.
          </p>

          <p className="text-sm text-slate-700 text-justify">
            Berdasarkan observasi tersebut, dirumuskan tiga fokus rekayasa sistem:
          </p>

          <ul className="list-disc pl-5 text-sm text-slate-700 space-y-2">
            <li>
              <strong>Penyediaan Aliran Dinamis:</strong> Membutuhkan pompa sirkulasi air mancur yang beroperasi kontinu (*always-on*) untuk merangsang naluri minum hewan sekaligus memperkaya kadar oksigen air.
            </li>
            <li>
              <strong>Otomasi Pengisian & Proteksi:</strong> Membutuhkan sistem pengisian otomatis (*auto-refill*) dari tangki cadangan utama ke mangkuk minum saat air surut, dilengkapi proteksi *anti-dry-run* agar pompa tidak menyala saat tandon kosong.
            </li>
            <li>
              <strong>Kemandirian Sistem:</strong> Menghilangkan ketergantungan pada API cloud pihak ketiga dengan mengintegrasikan database lokal SQLite bawaan Next.js, sehingga sistem dapat berjalan secara *offline* di jaringan lokal.
            </li>
          </ul>
        </section>

        {/* ======================================================== */}
        {/* BAB 3: SPESIFIKASI PERANGKAT KERAS & KALIBRASI FISIS */}
        {/* ======================================================== */}
        <section className="pt-8 space-y-4">
          <h2 className="text-lg font-black text-slate-900 tracking-tight uppercase">
            3. Spesifikasi Perangkat Keras & Formula Fisis
          </h2>

          <p className="text-sm text-slate-700 text-justify">
            Seluruh subsistem perangkat keras dirangkai terpusat pada mikrokontroler ESP32 NodeMCU V1. Berikut adalah daftar komponen dan pemetaan pinout GPIO:
          </p>

          {/* Tabel Komponen Bersih */}
          <div className="overflow-x-auto border-t border-b border-slate-200 my-4">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 font-bold bg-slate-50/50">
                  <th className="py-2.5 px-3">Komponen</th>
                  <th className="py-2.5 px-3">Spesifikasi / Pinout</th>
                  <th className="py-2.5 px-3">Peran Fungsional</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                <tr>
                  <td className="py-2.5 px-3 font-bold text-slate-900">ESP32 NodeMCU</td>
                  <td className="py-2.5 px-3 font-mono text-sky-700">DevKit V1 (38-Pin)</td>
                  <td className="py-2.5 px-3">Unit pemroses utama, konektivitas WiFi & MQTT client</td>
                </tr>
                <tr>
                  <td className="py-2.5 px-3 font-bold text-slate-900">Sensor Ultrasonik</td>
                  <td className="py-2.5 px-3 font-mono text-sky-700">HY-SRF05 (Trig 21, Echo 18)</td>
                  <td className="py-2.5 px-3">Pengukuran level permukaan air tangki cadangan 9,26 L tanpa kontak</td>
                </tr>
                <tr>
                  <td className="py-2.5 px-3 font-bold text-slate-900">Sensor Water Level</td>
                  <td className="py-2.5 px-3 font-mono text-sky-700">Resistif Merah (GPIO 34 ADC)</td>
                  <td className="py-2.5 px-3">Pengukuran ketinggian analog mangkuk minum (0 - 576 ml)</td>
                </tr>
                <tr>
                  <td className="py-2.5 px-3 font-bold text-slate-900">Relay Pompa 1 (Refill)</td>
                  <td className="py-2.5 px-3 font-mono text-sky-700">GPIO 27 (Active-LOW)</td>
                  <td className="py-2.5 px-3">Pengendali daya pompa pengisi dari jerigen ke mangkuk</td>
                </tr>
                <tr>
                  <td className="py-2.5 px-3 font-bold text-slate-900">Relay Pompa 2 (Air Mancur)</td>
                  <td className="py-2.5 px-3 font-mono text-sky-700">GPIO 26 (Active-LOW)</td>
                  <td className="py-2.5 px-3">Pengendali daya pompa sirkulasi air mancur (Default: ON)</td>
                </tr>
                <tr>
                  <td className="py-2.5 px-3 font-bold text-slate-900">Indikator LED & Buzzer</td>
                  <td className="py-2.5 px-3 font-mono text-sky-700">LED Hijau (22), Merah (23), Buzzer (25)</td>
                  <td className="py-2.5 px-3">Alarm visual dan nada peringatan saat air tangki cadangan &le; 20%</td>
                </tr>
              </tbody>
            </table>
          </div>

          <h3 className="text-sm font-bold text-slate-900 pt-2">
            Perhitungan Geometri Wadah Cadangan (Piramida Persegi Terpancung)
          </h3>
          <p className="text-sm text-slate-700 text-justify">
            Wadah tandon utama yang digunakan berbentuk piramida terpancung dengan sisi alas dasar <span className="font-mono font-semibold">a = 19 cm</span>, sisi bibir atas <span className="font-mono font-semibold">b = 22 cm</span>, dan tinggi wadah <span className="font-mono font-semibold">h = 22 cm</span>.
          </p>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 font-mono text-xs text-slate-800 space-y-1">
            <div>V = (h / 3) &times; (a&sup2; + b&sup2; + a &times; b)</div>
            <div>V = (22 / 3) &times; (19&sup2; + 22&sup2; + 19 &times; 22)</div>
            <div>V = (22 / 3) &times; (361 + 484 + 418) = (22 / 3) &times; 1263 = <span className="font-bold text-sky-700">9.262 cm&sup3; &approx; 9,26 Liter</span></div>
          </div>

          <p className="text-xs text-slate-600">
            <strong>Kalibrasi Sensor Ultrasonik:</strong> Jarak pantul 3 cm dikonfigurasi sebagai kondisi 100% penuh, dan jarak pantul 22 cm dikonfigurasi sebagai kondisi 0% kosong.
          </p>

          <h3 className="text-sm font-bold text-slate-900 pt-3">
            Perhitungan Geometri Wadah Mangkuk Minum (Balok Persegi Panjang)
          </h3>
          <p className="text-sm text-slate-700 text-justify">
            Wadah minum hewan peliharaan berbentuk balok persegi panjang dengan panjang <span className="font-mono font-semibold">p = 16 cm</span>, lebar <span className="font-mono font-semibold">l = 8 cm</span>, dan tinggi wadah <span className="font-mono font-semibold">t = 4,5 cm</span>.
          </p>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 font-mono text-xs text-slate-800 space-y-1">
            <div>Luas Alas (A) = p &times; l = 16 &times; 8 = 128 cm&sup2;</div>
            <div>V_maks = A &times; t = 128 &times; 4,5 = <span className="font-bold text-sky-700">576 cm&sup3; = 576 ml</span></div>
            <div>Level Refill (&le; 30%) = 173 ml (ketinggian air &approx; 1,35 cm) | Level Penuh (&ge; 85%) = 490 ml (ketinggian air &approx; 3,8 cm)</div>
          </div>
        </section>

        {/* ======================================================== */}
        {/* BAB 4: LOGIKA DUAL POMPA & SISTEM ALARM */}
        {/* ======================================================== */}
        <section className="pt-8 space-y-4">
          <h2 className="text-lg font-black text-slate-900 tracking-tight uppercase">
            4. Logika Dual Pompa & Sistem Alarm
          </h2>

          <p className="text-sm text-slate-700 text-justify">
            Sistem PurrFlow menerapkan kendali otomasi independen untuk masing-masing aktuator:
          </p>

          <div className="space-y-4 text-sm text-slate-700">
            <div className="border-l-2 border-slate-300 pl-4 py-1">
              <strong className="text-slate-900">A. Pompa 1 (GPIO 27 — Auto-Refill Mangkuk):</strong>
              <p className="mt-1 text-slate-600">
                Berfungsi memindahkan air dari tandon jerigen ke mangkuk minum. Pompa akan menyala otomatis jika air mangkuk &le; 30% (ADC &le; 1200) dan volume tangki cadangan &gt; 5%. Pompa otomatis mati jika air mangkuk &ge; 85% (ADC &ge; 2000) atau volume cadangan &le; 5% (proteksi anti-dry-run). Status otomatis dapat dikesampingkan sewaktu-waktu oleh perintah <em>manual override</em> via web dashboard.
              </p>
            </div>

            <div className="border-l-2 border-slate-300 pl-4 py-1">
              <strong className="text-slate-900">B. Pompa 2 (GPIO 26 — Sirkulasi Air Mancur):</strong>
              <p className="mt-1 text-slate-600">
                Berfungsi menghasilkan pancuran air terus-menerus. Dikonfigurasi aktif secara bawaan (<strong>Default: ALWAYS ON</strong>) sejak mikrokontroler dinyalakan. Pengguna dapat mematikan atau menyalakan kembali pompa air mancur ini melalui saklar web dashboard.
              </p>
            </div>

            <div className="border-l-2 border-slate-300 pl-4 py-1">
              <strong className="text-slate-900">C. Alarm Ambang Batas Tangki Cadangan (&le; 20%):</strong>
              <p className="mt-1 text-slate-600">
                Jika volume tangki cadangan turun hingga &le; 20%, sistem secara instan mengaktifkan <strong>LED Merah (HIGH)</strong>, mematikan <strong>LED Hijau (LOW)</strong>, dan membunyikan <strong>Buzzer Alarm (HIGH)</strong>. Saat air terisi kembali di atas 20%, LED Hijau kembali aktif, LED Merah padam, dan buzzer berhenti berbunyi.
              </p>
            </div>
          </div>
        </section>

        {/* ======================================================== */}
        {/* BAB 5: DIAGRAM ALIR LOGIKA SISTEM (FLOWCHART) */}
        {/* ======================================================== */}
        <section className="pt-8 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-black text-slate-900 tracking-tight uppercase">
                5. Diagram Alir Sistem (Flowchart)
              </h2>
              <p className="text-xs text-slate-500">
                Alur eksekusi inisialisasi, loop pembacaan sensor, komunikasi MQTT, dan kontrol aktuator
              </p>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsModalOpen(true)}
                className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs flex items-center gap-1.5 transition cursor-pointer"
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
                <Download className="w-3.5 h-3.5" /> Unduh PNG
              </a>
            </div>
          </div>

          {/* Interactive Zoom Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 py-2 px-3 rounded-xl bg-slate-50 border border-slate-200 text-xs">
            <div className="flex items-center gap-1.5 font-bold text-slate-700">
              <span className="text-slate-500 text-[11px] font-medium mr-1">Skala Gambar:</span>
              <button
                onClick={() => setZoomLevel((prev) => Math.max(50, prev - 25))}
                className="p-1 rounded-md bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 transition disabled:opacity-40 cursor-pointer"
                disabled={zoomLevel <= 50}
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <span className="px-2 py-0.5 rounded bg-white border border-slate-200 font-mono text-sky-700 font-bold text-xs">
                {zoomLevel}%
              </span>
              <button
                onClick={() => setZoomLevel((prev) => Math.min(200, prev + 25))}
                className="p-1 rounded-md bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 transition disabled:opacity-40 cursor-pointer"
                disabled={zoomLevel >= 200}
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setZoomLevel(100)}
                className="px-2 py-1 rounded bg-white border border-slate-200 hover:bg-slate-100 text-slate-600 text-[11px] font-bold transition flex items-center gap-1 ml-1 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" /> Reset
              </button>
            </div>

            <span className="text-[11px] text-slate-400 font-medium">
              Resolusi Penuh 1500 &times; 5200 px &bull; Gulir ke bawah untuk melihat alur
            </span>
          </div>

          {/* Canvas Gambar Flowchart Murni */}
          <div className="border border-slate-200 rounded-2xl bg-slate-50/50 p-4 sm:p-6 overflow-auto max-h-[750px] shadow-inner flex justify-center">
            <div
              style={{
                width: `${Math.round(zoomLevel * 8.5)}px`,
                maxWidth: "none",
                transition: "width 0.15s ease-out",
              }}
              className="shrink-0 flex justify-center"
            >
              <img
                src="/Flowchart_ESP32_PurrFlow.png"
                alt="Gambar 1: Diagram Alir Logika ESP32 PurrFlow"
                className="w-full h-auto object-contain rounded-xl shadow-md border border-slate-200 bg-white cursor-zoom-in"
                onClick={() => setIsModalOpen(true)}
                title="Klik untuk memperbesar layar penuh"
              />
            </div>
          </div>
          <p className="text-center text-xs text-slate-400 italic">
            Gambar 1: Diagram Alir Logika Pemrosesan Sensor, Kontrol Dual Pompa, dan Alarm ESP32
          </p>
        </section>

        {/* ======================================================== */}
        {/* BAB 6: CATATAN REKAYASA & TROUBLESHOOTING */}
        {/* ======================================================== */}
        <section className="pt-8 space-y-4">
          <h2 className="text-lg font-black text-slate-900 tracking-tight uppercase">
            6. Catatan Rekayasa & Pemecahan Masalah
          </h2>

          <div className="space-y-4 text-sm text-slate-700">
            <div className="border-l-2 border-slate-200 pl-4 py-1">
              <strong className="text-slate-900">1. Pencegahan Relay Glitch saat Booting:</strong>
              <p className="text-slate-600 mt-1">
                Modul relay active-low sempat menutup sesaat saat ESP32 pertama kali dinyalakan. Kendala diatasi dengan mengeksekusi <code className="bg-slate-100 px-1 py-0.5 rounded text-xs font-mono">digitalWrite(PIN, HIGH)</code> terlebih dahulu sebelum memanggil <code className="bg-slate-100 px-1 py-0.5 rounded text-xs font-mono">pinMode(PIN, OUTPUT)</code>.
              </p>
            </div>

            <div className="border-l-2 border-slate-200 pl-4 py-1">
              <strong className="text-slate-900">2. Stabilisasi Pembacaan Sensor ADC:</strong>
              <p className="text-slate-600 mt-1">
                Riak air dari pompa sirkulasi menyebabkan pembacaan analog berfluktuasi. Diterapkan filter rata-rata bergerak (*moving average*) 10 sampel dan jarak histeresis yang tegas: pompa aktif saat ADC &le; 1200 dan mati saat ADC &ge; 2000.
              </p>
            </div>

            <div className="border-l-2 border-slate-200 pl-4 py-1">
              <strong className="text-slate-900">3. Penguncian Concurrency Database SQLite (SQLITE_BUSY):</strong>
              <p className="text-slate-600 mt-1">
                Kompilasi multi-thread Next.js memicu lock database. Diatasi dengan mengaktifkan mode <code className="bg-slate-100 px-1 py-0.5 rounded text-xs font-mono">journal_mode = WAL</code>, menyetel <code className="bg-slate-100 px-1 py-0.5 rounded text-xs font-mono">busy_timeout = 10000 ms</code>, dan memuat koneksi database secara *lazy on-demand*.
              </p>
            </div>
          </div>
        </section>

        {/* ======================================================== */}
        {/* BAB 7: KESIMPULAN & PENGEMBANGAN MASA DEPAN */}
        {/* ======================================================== */}
        <section className="pt-8 space-y-4">
          <h2 className="text-lg font-black text-slate-900 tracking-tight uppercase">
            7. Kesimpulan & Pengembangan Mendatang
          </h2>

          <p className="text-sm text-slate-700 text-justify">
            PurrFlow telah berhasil dirancang dan diuji sebagai sistem dispenser air minum hewan peliharaan cerdas yang mandiri. Logika dual pompa dan alarm ambang batas &le; 20% bekerja secara presisi di lapangan, dengan latensi kontrol MQTT berkisar 180 - 240 ms.
          </p>

          <p className="text-sm text-slate-700 text-justify">
            Peluang pengembangan lanjutan difokuskan pada pengayaan instrumentasi IoT non-kamera:
          </p>

          <ul className="list-disc pl-5 text-sm text-slate-700 space-y-1.5">
            <li><strong>Modul Filtrasi Karbon & UVC:</strong> Menjaga kemurnian dan mensterilkan bakteri pada sirkulasi air mancur.</li>
            <li><strong>Sensor Kekeruhan Air (Turbidity):</strong> Mengukur tingkat kejernihan air mangkuk secara optik sebagai indikator pembersihan wadah.</li>
            <li><strong>Sensor Suhu Air (DS18B20):</strong> Memantau temperatur air minum agar selalu sejuk dan segar.</li>
            <li><strong>Notifikasi Bot Telegram / WhatsApp:</strong> Mengirimkan peringatan instan ke ponsel pemilik saat air tangki menipis.</li>
          </ul>
        </section>

      </div>

      {/* Lightbox Modal Fullscreen Flowchart */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex flex-col items-center p-3 sm:p-6 overflow-hidden">
          <div className="w-full max-w-6xl flex items-center justify-between text-white py-2 px-3 mb-2">
            <span className="font-extrabold text-sm sm:text-base">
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
    </article>
  );
};
