import type { Metadata } from "next";
import { Suspense } from "react";
import { SearchPageClient } from "./SearchPageClient";

export const metadata: Metadata = {
  title: "Pencarian Soal",
  description: "Cari soal dari seluruh mata kuliah dengan full-text search.",
};

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="py-8 text-center text-slate-400">Memuat...</div>}>
      <SearchPageClient />
    </Suspense>
  );
}
