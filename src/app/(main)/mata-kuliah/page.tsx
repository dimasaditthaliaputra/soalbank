import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Plus, BookOpen } from "lucide-react";
import { mataKuliahRepository } from "@/lib/repositories/mata-kuliah.repository";
import { MataKuliahCard } from "@/components/mata-kuliah/MataKuliahCard";
import { SkeletonMataKuliahCard } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { Button } from "@/components/ui/Button";
import { ROUTES } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Daftar Mata Kuliah",
  description: "Jelajahi semua mata kuliah yang tersedia di SoalBank.",
};

export const revalidate = 60;

async function MataKuliahGrid() {
  const { data, total } = await mataKuliahRepository.getList(1, 50);

  if (data.length === 0) {
    return (
      <EmptyState
        icon={<BookOpen size={32} aria-hidden="true" />}
        title="Belum ada mata kuliah"
        description="Belum ada mata kuliah yang ditambahkan. Jadilah yang pertama!"
        action={{
          label: "Tambah Mata Kuliah",
          href: ROUTES.kontribusiMataKuliah,
        }}
      />
    );
  }

  return (
    <>
      <p className="text-sm text-slate-500 mb-4">{total} mata kuliah tersedia</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {data.map((mk, i) => (
          <MataKuliahCard key={mk.id} mataKuliah={mk} index={i} />
        ))}
      </div>
    </>
  );
}

export default function MataKuliahPage() {
  return (
    <div className="max-w-screen-xl mx-auto px-4 md:px-8 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900">Mata Kuliah</h1>
          <p className="text-slate-600 mt-1 text-sm">
            Pilih mata kuliah untuk menjelajahi soal-soal latihan.
          </p>
        </div>
        <Link href={ROUTES.kontribusiMataKuliah}>
          <Button size="sm">
            <Plus size={16} aria-hidden="true" />
            Tambah Mata Kuliah
          </Button>
        </Link>
      </div>

      <Suspense
        fallback={
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <SkeletonMataKuliahCard key={i} />
            ))}
          </div>
        }
      >
        <MataKuliahGrid />
      </Suspense>
    </div>
  );
}
