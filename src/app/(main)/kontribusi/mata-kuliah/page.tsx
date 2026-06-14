import type { Metadata } from "next";
import { MataKuliahForm } from "@/components/contribution/MataKuliahForm";

export const metadata: Metadata = {
  title: "Tambah Mata Kuliah",
  description: "Buat mata kuliah baru di SoalBank.",
};

export default function KontribusiMataKuliahPage() {
  return (
    <div className="max-w-2xl mx-auto px-4 md:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-2xl md:text-3xl font-bold text-slate-900 mb-2">
          Tambah Mata Kuliah
        </h1>
        <p className="text-slate-600 text-sm">
          Buat mata kuliah baru agar soal-soal bisa terorganisir dengan baik.
        </p>
      </div>
      <MataKuliahForm />
    </div>
  );
}
