"use client";

import React, { useEffect, useState, useCallback } from "react";
import { Sidebar, ActiveTab } from "@/components/Sidebar";
import { PurrFlowHeader } from "@/components/PurrFlowHeader";
import { DashboardView } from "@/components/DashboardView";
import { RiwayatView } from "@/components/RiwayatView";
import { SistemAlatView } from "@/components/SistemAlatView";
import { ArtikelView } from "@/components/ArtikelView";
import { useMqtt } from "@/hooks/useMqtt";
import { getWaterLogs, getDailyConsumption, subscribeToWaterLogs, getLastTelemetryFromDb } from "@/lib/supabase";
import { WaterLog, DailyWaterStat } from "@/types/iot";
import { generateSeedDailyStats, generateSeedWaterLogs } from "@/lib/seedData";
import { Menu, X, PawPrint } from "lucide-react";

export default function PurrFlowApp() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("dashboard");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const {
    status: mqttStatus,
    telemetry,
    lastMessage,
    publish,
    setPump1State,
    setPump2State,
    updateTelemetry,
    simulateTelemetryUpdate,
    topics,
  } = useMqtt();

  const [logs, setLogs] = useState<WaterLog[]>(generateSeedWaterLogs);
  const [dailyStats, setDailyStats] = useState<DailyWaterStat[]>(generateSeedDailyStats);
  const [isLoadingSupabase, setIsLoadingSupabase] = useState(false);

  // Fetch data riwayat & statistik dari database (Tabel water_logs)
  const loadDatabaseData = useCallback(async () => {
    setIsLoadingSupabase(true);
    try {
      const [logsRes, statsRes] = await Promise.all([
        getWaterLogs(10),
        getDailyConsumption(),
      ]);

      setLogs(logsRes.data);
      setDailyStats(statsRes.stats);
    } catch (err) {
      console.error("Gagal mengambil data dari database:", err);
    } finally {
      setIsLoadingSupabase(false);
    }
  }, []);

  useEffect(() => {
    loadDatabaseData();

    // Subscribe realtime CDC jika terhubung dengan Supabase
    const unsubscribe = subscribeToWaterLogs((newLog) => {
      setLogs((prev) => [newLog, ...prev.slice(0, 9)]);
      loadDatabaseData();
    });

    // Polling periodik (setiap 4 detik) untuk auto-sinkronisasi database SQLite lokal
    const timer = setInterval(() => {
      loadDatabaseData();
    }, 4000);

    return () => {
      unsubscribe();
      clearInterval(timer);
    };
  }, [loadDatabaseData]);

  const titles: Record<ActiveTab, string> = {
    dashboard: "Dashboard",
    riwayat: "Riwayat & Analitik",
    sistem: "Sistem & Alat",
    artikel: "Artikel & Dokumentasi",
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row text-slate-800 antialiased font-sans">
      
      {/* Mobile Top App Bar */}
      <div className="md:hidden bg-sky-500 text-white border-b border-sky-600 px-4 py-3 flex items-center justify-between sticky top-0 z-40 shadow-xs">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-white text-sky-500 flex items-center justify-center">
            <PawPrint className="w-4 h-4 fill-current" />
          </div>
          <span className="font-extrabold text-base text-white">PurrFlow</span>
        </div>

        <button
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="p-1.5 rounded-lg text-white hover:bg-sky-600 transition"
        >
          {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Sidebar Overlay */}
      {isMobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex">
          <div className="w-64 bg-sky-500 h-full shadow-2xl">
            <Sidebar
              activeTab={activeTab}
              onTabChange={(tab) => {
                setActiveTab(tab);
                setIsMobileMenuOpen(false);
              }}
              mqttConnected={mqttStatus === "CONNECTED"}
            />
          </div>
          <div className="flex-1" onClick={() => setIsMobileMenuOpen(false)} />
        </div>
      )}

      {/* Desktop Sidebar (Sesuai Referensi PurrFlow) */}
      <div className="hidden md:block">
        <Sidebar
          activeTab={activeTab}
          onTabChange={setActiveTab}
          mqttConnected={mqttStatus === "CONNECTED"}
        />
      </div>

      {/* Main Content Area */}
      <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full">
        <PurrFlowHeader title={titles[activeTab]} />

        {/* Tab 1: Dashboard View */}
        {activeTab === "dashboard" && (
          <DashboardView
            telemetry={telemetry}
            onTogglePump1={setPump1State}
            onTogglePump2={setPump2State}
            rawMqttMessage={lastMessage}
            topicPump1={topics.pump1Control}
            topicPump2={topics.pump2Control}
            mqttConnected={mqttStatus === "CONNECTED"}
          />
        )}

        {/* Tab 2: Riwayat & Analitik View */}
        {activeTab === "riwayat" && (
          <RiwayatView
            dailyStats={dailyStats}
            logs={logs}
            onRefresh={loadDatabaseData}
            isLoading={isLoadingSupabase}
          />
        )}

        {/* Tab 3: Sistem & Alat View */}
        {activeTab === "sistem" && (
          <SistemAlatView
            telemetry={telemetry}
            onTogglePump1={setPump1State}
            onTogglePump2={setPump2State}
            onUpdateLocal={simulateTelemetryUpdate}
            onPublishMqtt={publish}
            telemetryTopic={topics.telemetry}
            onNavigateDashboard={() => setActiveTab("dashboard")}
          />
        )}

        {/* Tab 4: Artikel & Dokumentasi Proyek */}
        {activeTab === "artikel" && <ArtikelView />}
      </main>

    </div>
  );
}
