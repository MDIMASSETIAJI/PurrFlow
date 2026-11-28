"use client";

import React from "react";
import { Bell, User, HelpCircle } from "lucide-react";

interface PurrFlowHeaderProps {
  title: string;
}

export const PurrFlowHeader: React.FC<PurrFlowHeaderProps> = ({ title }) => {
  return (
    <header className="flex items-center justify-between pb-4 border-b border-slate-200/80 mb-6">
      <h2 className="text-2xl font-black text-slate-800 tracking-tight">
        {title}
      </h2>

      {/* Right Controls */}
      <div className="flex items-center gap-2.5">
        <button
          className="w-9 h-9 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-500 hover:text-slate-800 hover:bg-slate-50 transition shadow-2xs"
          title="Bantuan & Petunjuk"
        >
          <HelpCircle className="w-4 h-4" />
        </button>

        <button
          className="relative w-9 h-9 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-500 hover:text-slate-800 hover:bg-slate-50 transition shadow-2xs"
          title="Notifikasi"
        >
          <Bell className="w-4 h-4" />
        </button>

        <div
          className="w-9 h-9 rounded-xl bg-sky-100 border border-sky-200 flex items-center justify-center text-sky-800 font-bold text-xs shadow-2xs"
          title="Profil Pengguna"
        >
          <User className="w-4 h-4 text-sky-700" />
        </div>
      </div>
    </header>
  );
};

