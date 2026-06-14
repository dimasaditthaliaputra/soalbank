"use client";

import React, { useState, useEffect } from "react";
import { useCamouflage } from "@/lib/context/CamouflageContext";
import Link from "next/link";

export function CamouflageWrapper({ children }: { children: React.ReactNode }) {
  const { isCamouflage } = useCamouflage();
  const [time, setTime] = useState("-00:29:51");

  useEffect(() => {
    // Ticking timer for retro exam page aesthetics
    let seconds = 1791; // 29m 51s
    const interval = setInterval(() => {
      seconds--;
      if (seconds <= 0) seconds = 1800;
      const m = Math.floor((seconds % 3600) / 60);
      const s = seconds % 60;
      const pad = (n: number) => String(n).padStart(2, "0");
      setTime(`-00:${pad(m)}:${pad(s)}`);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  if (!isCamouflage) {
    return <>{children}</>;
  }

  // Camouflage Layout (TCExam Polinema style)
  return (
    <div className="min-h-screen bg-[#CCCCCC] font-sans text-black flex flex-col items-center py-4 text-[13px]">
      <div className="w-[1000px] bg-white border border-[#AAAAAA] shadow-md flex flex-col">
        {/* TCExam Header */}
        <div className="bg-[#1A477C] text-white p-4 flex items-center gap-4 border-b border-[#0F3057]">
          {/* Polinema Logo SVG */}
          <svg className="w-16 h-16 shrink-0" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="50" cy="50" r="45" fill="#1A477C" stroke="#FFFFFF" strokeWidth="2.5" />
            <circle cx="50" cy="50" r="38" stroke="#FFA726" strokeWidth="2" />
            {/* Flower/Star Pattern */}
            <path
              d="M 50,15 A 35,35 0 0,1 85,50 A 35,35 0 0,1 50,85 A 35,35 0 0,1 15,50 A 35,35 0 0,1 50,15 Z"
              stroke="#FFFFFF"
              strokeWidth="1.5"
              strokeDasharray="4 2.5"
            />
            {/* Pentagram / Lotus shield */}
            <polygon points="50,24 72,40 64,66 36,66 28,40" fill="#FFA726" stroke="#FFFFFF" strokeWidth="1" />
            {/* Center ring */}
            <circle cx="50" cy="48" r="10" fill="#1A477C" stroke="#FFFFFF" strokeWidth="1" />
            <circle cx="50" cy="48" r="6" fill="#FFFFFF" />
            <polygon points="50,40 54,46 61,46 56,50 58,56 50,52 42,56 44,50 39,46 46,46" fill="#FFA726" />
          </svg>
          <div className="flex flex-col">
            <h1 className="text-[17px] font-bold tracking-wide leading-tight uppercase font-sans">Sistem Ujian Daring</h1>
            <h2 className="text-[14px] font-bold tracking-wide leading-tight uppercase font-sans">Jurusan Teknologi Informasi</h2>
            <h3 className="text-[12px] font-semibold opacity-95 uppercase font-sans">POLITEKNIK NEGERI MALANG</h3>
          </div>
        </div>

        {/* Orange sub-header bar */}
        <div className="bg-[#FFA726] text-black px-4 py-1.5 flex items-center justify-between border-b border-[#E68A00] font-semibold text-xs">
          <div className="flex items-center gap-4">
            <Link href="/" className="hover:underline">Beranda</Link>
            <Link href="/mata-kuliah" className="hover:underline">User</Link>
            <Link href="/" className="hover:underline">Logout</Link>
          </div>
          <div className="text-sm font-mono font-bold">{time}</div>
        </div>

        {/* Main white content block */}
        <div className="p-6 bg-white min-h-[500px]">
          {children}
        </div>

        {/* TCExam Gray Bar */}
        <div className="bg-[#333333] text-white px-4 py-1 flex items-center justify-between text-xs font-mono">
          <div>
            user: <span className="font-semibold text-slate-300">244107060114</span>
          </div>
          <div className="bg-[#D32F2F] text-white px-2 py-0.5 rounded font-bold text-[10px] cursor-pointer hover:bg-red-700 uppercase">
            logout
          </div>
        </div>

        {/* Footer info & W3C validator links */}
        <div className="bg-white py-4 flex flex-col items-center justify-center gap-2 border-t border-[#E0E0E0] text-[11px] text-[#666666]">
          <div>
            TCExam ver. 14.4.0 - Copyright © 2004-2020 Nicola Asuni - <span className="underline cursor-pointer">Tecnick.com LTD</span>
          </div>
          <div className="flex gap-2">
            <span className="px-1.5 py-0.5 border border-amber-400 bg-amber-50 text-[9px] font-mono text-amber-700 font-bold">W3C XHTML 1.0</span>
            <span className="px-1.5 py-0.5 border border-blue-400 bg-blue-50 text-[9px] font-mono text-blue-700 font-bold">W3C CSS 2.0</span>
            <span className="px-1.5 py-0.5 border border-green-400 bg-green-50 text-[9px] font-mono text-green-700 font-bold">W3C WAI-AAA</span>
          </div>
        </div>
      </div>
    </div>
  );
}
