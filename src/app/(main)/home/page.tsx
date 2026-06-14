import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { BookOpen, PlusCircle, Sparkles, Upload, ArrowRight, TrendingUp } from "lucide-react";
import { mataKuliahRepository } from "@/lib/repositories/mata-kuliah.repository";
import { questionRepository } from "@/lib/repositories/question.repository";
import { MataKuliahCard } from "@/components/mata-kuliah/MataKuliahCard";
import { QuestionCard } from "@/components/question/QuestionCard";
import { SearchBar } from "@/components/search/SearchBar";
import { SkeletonMataKuliahCard, SkeletonCard } from "@/components/ui/Skeleton";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ROUTES } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Beranda — SoalBank",
  description: "Temukan dan tambahkan soal latihan. Bank soal kolaboratif offline-first.",
};

// Revalidate every 60s
export const revalidate = 60;

async function RecentMataKuliah() {
  const { data } = await mataKuliahRepository.getList(1, 6);

  if (data.length === 0) {
    return (
      <div className="text-center py-12 text-slate-500">
        Belum ada mata kuliah.{" "}
        <Link href={ROUTES.kontribusiMataKuliah} className="text-blue-600 font-medium hover:underline">
          Jadilah yang pertama!
        </Link>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {data.map((mk, i) => (
        <MataKuliahCard key={mk.id} mataKuliah={mk} index={i} />
      ))}
    </div>
  );
}

async function RecentQuestions() {
  // Get recent questions by fetching from search with no filter
  const { data } = await questionRepository.search({ query: "", sort: "newest", limit: 6 });

  if (data.length === 0) {
    return (
      <div className="text-center py-12 text-slate-500">
        Belum ada soal.{" "}
        <Link href={ROUTES.kontribusiSoal} className="text-blue-600 font-medium hover:underline">
          Tambah soal pertama!
        </Link>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {data.map((q) => (
        <QuestionCard key={q.id} question={q} />
      ))}
    </div>
  );
}

const quickActions = [
  {
    icon: PlusCircle,
    label: "Tambah Soal",
    href: ROUTES.kontribusiSoal,
    color: "bg-blue-50 text-blue-600",
    description: "Kontribusi soal baru",
  },
  {
    icon: BookOpen,
    label: "Lihat Mata Kuliah",
    href: ROUTES.mataKuliah,
    color: "bg-green-50 text-green-600",
    description: "Jelajahi semua topik",
  },
  {
    icon: Sparkles,
    label: "AI Generator",
    href: ROUTES.aiGenerator,
    color: "bg-yellow-50 text-yellow-600",
    description: "Generate soal dengan AI",
  },
  {
    icon: Upload,
    label: "Import JSON",
    href: ROUTES.import,
    color: "bg-purple-50 text-purple-600",
    description: "Upload banyak soal",
  },
];

export default function HomePage() {
  return (
    <div className="max-w-screen-xl mx-auto px-4 md:px-8 py-8 space-y-12">
      {/* Hero Search */}
      <section className="text-center py-8">
        <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mb-3">
          Temukan Soal yang Kamu Butuhkan
        </h1>
        <p className="text-slate-600 mb-8 max-w-lg mx-auto">
          Cari dari ribuan soal ujian, atau tambahkan soal baru untuk membantu sesama.
        </p>
        <div className="max-w-2xl mx-auto">
          <SearchBar size="lg" placeholder="Cari soal, jawaban, atau mata kuliah..." />
        </div>
      </section>

      {/* Quick Actions */}
      <section aria-labelledby="quick-actions-heading">
        <h2 id="quick-actions-heading" className="sr-only">Aksi cepat</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {quickActions.map(({ icon: Icon, label, href, color, description }) => (
            <Link
              key={href}
              href={href}
              className="flex flex-col items-center gap-2 p-4 rounded-2xl border border-slate-200 bg-white hover:shadow-sm transition-all group"
            >
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color}`}>
                <Icon size={22} aria-hidden="true" />
              </div>
              <span className="font-semibold text-sm text-slate-900 group-hover:text-blue-600 transition-colors">
                {label}
              </span>
              <span className="text-[11px] text-slate-400 text-center">{description}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Recent Mata Kuliah */}
      <section aria-labelledby="mata-kuliah-heading">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <TrendingUp size={20} className="text-blue-600" aria-hidden="true" />
            <h2 id="mata-kuliah-heading" className="text-xl font-semibold text-slate-900">
              Mata Kuliah Populer
            </h2>
          </div>
          <Link
            href={ROUTES.mataKuliah}
            className="text-sm text-blue-600 hover:underline flex items-center gap-1"
          >
            Lihat semua <ArrowRight size={14} aria-hidden="true" />
          </Link>
        </div>
        <Suspense
          fallback={
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[1, 2, 3].map((i) => (
                <SkeletonMataKuliahCard key={i} />
              ))}
            </div>
          }
        >
          <RecentMataKuliah />
        </Suspense>
      </section>

      {/* Recent Questions */}
      <section aria-labelledby="recent-questions-heading">
        <div className="flex items-center justify-between mb-5">
          <h2 id="recent-questions-heading" className="text-xl font-semibold text-slate-900">
            Soal Terbaru
          </h2>
          <Link
            href={ROUTES.search}
            className="text-sm text-blue-600 hover:underline flex items-center gap-1"
          >
            Lihat semua <ArrowRight size={14} aria-hidden="true" />
          </Link>
        </div>
        <Suspense
          fallback={
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <SkeletonCard key={i} />
              ))}
            </div>
          }
        >
          <RecentQuestions />
        </Suspense>
      </section>
    </div>
  );
}
