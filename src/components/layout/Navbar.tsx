"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BookOpen,
  Search,
  Menu,
  X,
  PlusCircle,
  Upload,
  Sparkles,
  Home,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { SyncStatusIndicator } from "@/components/sync/SyncStatusIndicator";
import { ROUTES } from "@/lib/constants";

const navLinks = [
  { href: ROUTES.home, label: "Beranda", icon: Home },
  { href: ROUTES.mataKuliah, label: "Mata Kuliah", icon: BookOpen },
  { href: ROUTES.import, label: "Import JSON", icon: Upload },
  { href: ROUTES.aiGenerator, label: "AI Generator", icon: Sparkles },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  const isActive = (href: string) => pathname === href || pathname.startsWith(href + "/");

  return (
    <>
      <header className="sticky top-0 z-40 bg-white border-b border-slate-200 h-16">
        <div className="max-w-screen-xl mx-auto px-4 md:px-8 h-full flex items-center gap-4">
          {/* Logo */}
          <Link
            href={ROUTES.landing}
            className="flex items-center gap-2 shrink-0 font-bold text-slate-900 text-lg"
          >
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white text-sm font-bold">
              SB
            </div>
            <span className="hidden sm:block">SoalBank</span>
          </Link>

          {/* Desktop Nav Links */}
          <nav className="hidden lg:flex items-center gap-1 ml-4" aria-label="Navigasi utama">
            {navLinks.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                className={[
                  "px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                  isActive(href)
                    ? "bg-blue-50 text-blue-600"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-50",
                ].join(" ")}
              >
                {label}
              </Link>
            ))}
          </nav>

          {/* Search Bar (Desktop) */}
          <button
            onClick={() => router.push(ROUTES.search)}
            className="hidden md:flex flex-1 max-w-md items-center gap-2 h-10 px-4 rounded-full border border-slate-200 bg-slate-50 text-slate-400 text-sm shadow-[0_1px_2px_rgba(15,23,42,0.04)] hover:border-blue-400 hover:bg-white transition-all"
            aria-label="Buka pencarian"
          >
            <Search size={16} aria-hidden="true" />
            Cari soal, jawaban, atau mata kuliah...
          </button>

          {/* Right actions */}
          <div className="ml-auto flex items-center gap-2">
            <SyncStatusIndicator />

            {/* Tambah Soal CTA */}
            <Link href={ROUTES.kontribusiSoal} className="hidden sm:block">
              <Button size="sm" variant="primary">
                <PlusCircle size={16} aria-hidden="true" />
                Tambah Soal
              </Button>
            </Link>

            {/* Mobile: search icon */}
            <button
              onClick={() => router.push(ROUTES.search)}
              className="md:hidden text-slate-600 hover:text-blue-600 p-2 rounded-lg"
              aria-label="Buka pencarian"
            >
              <Search size={20} aria-hidden="true" />
            </button>

            {/* Mobile: hamburger */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden text-slate-600 hover:text-slate-900 p-2 rounded-lg"
              aria-label={mobileOpen ? "Tutup menu" : "Buka menu"}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <>
          <div
            className="fixed inset-0 bg-slate-900/20 z-30 lg:hidden"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <nav
            className="fixed top-16 left-0 right-0 bg-white border-b border-slate-200 z-30 lg:hidden p-4 space-y-1"
            aria-label="Navigasi mobile"
          >
            {navLinks.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                onClick={() => setMobileOpen(false)}
                className={[
                  "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors",
                  isActive(href)
                    ? "bg-blue-50 text-blue-600"
                    : "text-slate-700 hover:bg-slate-50",
                ].join(" ")}
              >
                <Icon size={18} aria-hidden="true" />
                {label}
              </Link>
            ))}
            <div className="pt-2 border-t border-slate-100">
              <Link
                href={ROUTES.kontribusiSoal}
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-blue-600 hover:bg-blue-50 transition-colors"
              >
                <PlusCircle size={18} aria-hidden="true" />
                Tambah Soal
              </Link>
            </div>
          </nav>
        </>
      )}
    </>
  );
}
