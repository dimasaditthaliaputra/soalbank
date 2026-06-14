import type { Metadata } from "next";
import { mataKuliahRepository } from "@/lib/repositories/mata-kuliah.repository";
import { SoalForm } from "@/components/contribution/SoalForm";

export const metadata: Metadata = {
  title: "Tambah Soal",
  description: "Kontribusikan soal baru ke bank soal kolaboratif.",
};

export default async function KontribusiSoalPage({
  searchParams,
}: {
  searchParams: Promise<{ mata_kuliah_id?: string }>;
}) {
  const { mata_kuliah_id } = await searchParams;
  const { data: mataKuliahList } = await mataKuliahRepository.getList(1, 100);

  return (
    <div className="max-w-2xl mx-auto px-4 md:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-2xl md:text-3xl font-bold text-slate-900 mb-2">Tambah Soal</h1>
        <p className="text-slate-600 text-sm">
          Isi formulir di bawah untuk berkontribusi soal baru. Soal akan tersimpan lokal
          terlebih dahulu dan disinkronkan ke server saat online.
        </p>
      </div>
      <SoalForm
        mataKuliahList={mataKuliahList.map((mk) => ({
          id: mk.id,
          nama: mk.nama,
          slug: mk.slug,
        }))}
        defaultMataKuliahId={mata_kuliah_id ?? ""}
      />
    </div>
  );
}
