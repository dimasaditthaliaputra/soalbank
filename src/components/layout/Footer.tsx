import Link from "next/link";
import { BookOpen } from "lucide-react";
import { ROUTES } from "@/lib/constants";

export function Footer() {
  return (
    <footer className="bg-white border-t border-slate-200 py-8 mt-auto">
      <div className="max-w-screen-xl mx-auto px-4 md:px-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-slate-900 font-semibold">
            <div className="w-7 h-7 bg-blue-600 rounded-md flex items-center justify-center text-white text-xs font-bold">
              SB
            </div>
            SoalBank
          </div>

          <nav className="flex flex-wrap items-center gap-4 text-sm text-slate-600" aria-label="Footer navigasi">
            <Link href={ROUTES.home} className="hover:text-blue-600 transition-colors">Beranda</Link>
            <Link href={ROUTES.mataKuliah} className="hover:text-blue-600 transition-colors">Mata Kuliah</Link>
            <Link href={ROUTES.kontribusiSoal} className="hover:text-blue-600 transition-colors">Kontribusi</Link>
            <Link href={ROUTES.aiGenerator} className="hover:text-blue-600 transition-colors">AI Generator</Link>
            <Link href={ROUTES.about} className="hover:text-blue-600 transition-colors">Tentang</Link>
          </nav>

          <p className="text-xs text-slate-400">
            © {new Date().getFullYear()} SoalBank. Dibuat untuk kemajuan pendidikan.
          </p>
        </div>
      </div>
    </footer>
  );
}
