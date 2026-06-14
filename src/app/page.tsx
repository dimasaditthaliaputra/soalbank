import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen, Search, Upload, Sparkles, Wifi, ChevronRight, Users, Zap } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ROUTES } from "@/lib/constants";

export const metadata: Metadata = {
  title: "SoalBank — Bank Soal Kolaboratif untuk Mahasiswa",
  description:
    "Platform bank soal kolaboratif modern. Temukan ribuan soal ujian, tambahkan kontribusi, gunakan AI Generator, dan akses offline kapan saja.",
};

const features = [
  {
    icon: Search,
    title: "Pencarian Cepat",
    description:
      "Full-text search bertenaga PostgreSQL GIN Index. Temukan soal relevan dalam <300ms.",
    color: "bg-blue-50 text-blue-600",
  },
  {
    icon: Sparkles,
    title: "AI JSON Generator",
    description:
      "Konversi gambar, screenshot, atau teks soal menjadi data terstruktur dengan Google Gemini.",
    color: "bg-yellow-50 text-yellow-600",
  },
  {
    icon: Wifi,
    title: "Offline-First",
    description:
      "Akses dan tambahkan soal meski tanpa internet. Sinkronisasi otomatis saat online kembali.",
    color: "bg-green-50 text-green-600",
  },
  {
    icon: Upload,
    title: "Import JSON Massal",
    description: "Upload ratusan soal sekaligus dengan validasi otomatis per baris.",
    color: "bg-purple-50 text-purple-600",
  },
  {
    icon: Users,
    title: "Kolaboratif",
    description:
      "Siapapun dapat berkontribusi soal baru. Bangun repository soal bersama-sama.",
    color: "bg-rose-50 text-rose-600",
  },
  {
    icon: Zap,
    title: "Performa Tinggi",
    description:
      "Next.js 16 App Router dengan Partial Prerendering. TTI < 2.5s bahkan di 3G.",
    color: "bg-orange-50 text-orange-600",
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Navbar minimal for landing */}
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur border-b border-slate-100">
        <div className="max-w-screen-xl mx-auto px-4 md:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-slate-900 text-lg">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white text-sm font-bold">
              SB
            </div>
            SoalBank
          </div>
          <nav className="hidden md:flex items-center gap-6 text-sm text-slate-600" aria-label="Landing navigasi">
            <Link href="#fitur" className="hover:text-blue-600 transition-colors">Fitur</Link>
            <Link href={ROUTES.about} className="hover:text-blue-600 transition-colors">Tentang</Link>
          </nav>
          <div className="flex items-center gap-3">
            <Link href={ROUTES.mataKuliah}>
              <Button variant="secondary" size="sm">Jelajahi</Button>
            </Link>
            <Link href={ROUTES.home}>
              <Button size="sm">Mulai Sekarang</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden">
        {/* Background decorations */}
        <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
          <div className="absolute -top-24 -right-24 w-96 h-96 bg-blue-100 rounded-full opacity-40 blur-3xl" />
          <div className="absolute top-1/2 -left-24 w-80 h-80 bg-yellow-100 rounded-full opacity-40 blur-3xl" />
        </div>

        <div className="relative max-w-screen-xl mx-auto px-4 md:px-8 pt-20 pb-24 text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-700 text-sm font-medium px-4 py-1.5 rounded-full mb-6 border border-blue-200">
            <Sparkles size={14} aria-hidden="true" />
            Didukung Google Gemini AI
          </div>

          <h1 className="text-4xl md:text-6xl font-bold text-slate-900 leading-tight mb-6 max-w-4xl mx-auto">
            Bank Soal Kolaboratif{" "}
            <span className="text-blue-600">Modern</span>{" "}
            untuk Mahasiswa
          </h1>

          <p className="text-lg text-slate-600 max-w-2xl mx-auto mb-10 leading-relaxed">
            Temukan ribuan soal latihan, tambahkan kontribusi baru, konversi foto soal menjadi
            data terstruktur dengan AI, dan akses semua fitur bahkan tanpa internet.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href={ROUTES.home}>
              <Button size="lg" className="w-full sm:w-auto">
                Jelajahi Soal
                <ChevronRight size={18} aria-hidden="true" />
              </Button>
            </Link>
            <Link href={ROUTES.kontribusiSoal}>
              <Button size="lg" variant="secondary" className="w-full sm:w-auto">
                Tambah Soal Baru
              </Button>
            </Link>
          </div>

          {/* Stats */}
          <div className="mt-16 flex flex-wrap justify-center gap-8 text-slate-600">
            {[
              { value: "Offline-First", label: "Akses tanpa internet" },
              { value: "AI-Powered", label: "Generate soal otomatis" },
              { value: "Open Source", label: "Bebas berkontribusi" },
            ].map(({ value, label }) => (
              <div key={value} className="text-center">
                <div className="text-xl font-bold text-slate-900">{value}</div>
                <div className="text-sm">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="fitur" className="py-24 bg-slate-50">
        <div className="max-w-screen-xl mx-auto px-4 md:px-8">
          <div className="text-center mb-14">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">
              Semua yang kamu butuhkan
            </h2>
            <p className="text-slate-600 max-w-xl mx-auto">
              SoalBank dirancang untuk kemudahan belajar dan kontribusi kolaboratif.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map(({ icon: Icon, title, description, color }) => (
              <Card key={title} className="group">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 ${color}`}>
                  <Icon size={24} aria-hidden="true" />
                </div>
                <h3 className="font-semibold text-slate-900 mb-2">{title}</h3>
                <p className="text-slate-600 text-sm leading-relaxed">{description}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-blue-600">
        <div className="max-w-screen-xl mx-auto px-4 md:px-8 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-white/20 rounded-2xl mb-6">
            <BookOpen size={32} className="text-white" aria-hidden="true" />
          </div>
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Siap mulai belajar lebih efektif?
          </h2>
          <p className="text-blue-100 text-lg mb-10 max-w-xl mx-auto">
            Bergabunglah dan mulai jelajahi bank soal kolaboratif terbesar.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href={ROUTES.mataKuliah}>
              <Button variant="accent" size="lg" className="w-full sm:w-auto">
                Lihat Mata Kuliah
                <ChevronRight size={18} aria-hidden="true" />
              </Button>
            </Link>
            <Link href={ROUTES.aiGenerator}>
              <Button
                size="lg"
                className="w-full sm:w-auto bg-white/10 hover:bg-white/20 text-white border border-white/30"
                variant="ghost"
              >
                <Sparkles size={18} aria-hidden="true" />
                Coba AI Generator
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-100 py-8">
        <div className="max-w-screen-xl mx-auto px-4 md:px-8 text-center text-sm text-slate-400">
          © {new Date().getFullYear()} SoalBank. Dibuat untuk kemajuan pendidikan.{" "}
          <Link href={ROUTES.about} className="hover:text-blue-600 transition-colors">Tentang Kami</Link>
        </div>
      </footer>
    </div>
  );
}
