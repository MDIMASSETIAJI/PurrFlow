"use client";

import React from "react";
import { PawPrint, LayoutDashboard, History, Wrench, BookOpen, Wifi } from "lucide-react";

export type ActiveTab = "dashboard" | "riwayat" | "sistem" | "artikel";

interface SidebarProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  mqttConnected: boolean;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onTabChange,
  mqttConnected,
}) => {
  const navItems = [
    {
      id: "dashboard" as ActiveTab,
      label: "Dashboard",
      icon: LayoutDashboard,
    },
    {
      id: "riwayat" as ActiveTab,
      label: "Riwayat",
      icon: History,
    },
    {
      id: "sistem" as ActiveTab,
      label: "Sistem & Alat",
      icon: Wrench,
    },
    {
      id: "artikel" as ActiveTab,
      label: "Artikel",
      icon: BookOpen,
    },
  ];

  return (
    <aside className="w-60 bg-sky-500 border-r border-sky-600/30 flex flex-col justify-between shrink-0 h-screen sticky top-0 p-5 select-none z-30 shadow-md text-white">
      <div>
        {/* Logo PurrFlow: Paw Icon + Droplet */}
        <div className="flex items-center gap-3 mb-8 px-1">
          <div className="w-10 h-10 rounded-2xl bg-white text-sky-500 flex items-center justify-center shadow-md shadow-sky-900/15">
            <PawPrint className="w-5 h-5 fill-current stroke-[2]" />
          </div>
          <div>
            <h1 className="text-xl font-black text-white tracking-tight leading-tight">
              PurrFlow
            </h1>
            <span className="text-[10px] font-bold text-sky-100/90 block tracking-wider uppercase">
              Smart Pet Water
            </span>
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onTabChange(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-2xl text-xs font-extrabold transition-all text-left ${
                  isActive
                    ? "bg-white text-sky-600 shadow-md shadow-sky-900/15"
                    : "text-sky-100 hover:text-white hover:bg-white/15"
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? "text-sky-600" : "text-sky-200"}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Server Connection Status */}
      <div className="pt-4 border-t border-sky-400/40">
        <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-white/15 backdrop-blur-md border border-white/20 text-white text-xs shadow-2xs">
          <Wifi className={`w-3.5 h-3.5 shrink-0 ${mqttConnected ? "text-emerald-300" : "text-rose-300"}`} />
          <div className="text-[11px] leading-tight">
            <span className="text-sky-100/80 block text-[10px] font-medium">Koneksi Server:</span>
            <span className={`font-black ${mqttConnected ? "text-white" : "text-rose-200"}`}>
              {mqttConnected ? "Aktif (MQTT)" : "Terputus (Offline)"}
            </span>
          </div>
        </div>
      </div>
    </aside>
  );
};
