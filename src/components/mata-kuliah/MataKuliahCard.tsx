import Link from "next/link";
import type { MataKuliah } from "@/types";
import { Badge } from "@/components/ui/Badge";
import { ROUTES } from "@/lib/constants";
import { getInitials } from "@/lib/utils/helpers";

interface MataKuliahCardProps {
  mataKuliah: MataKuliah;
  index?: number;
}

const avatarColors = [
  "bg-blue-100 text-blue-700",
  "bg-yellow-100 text-yellow-700",
  "bg-green-100 text-green-700",
  "bg-purple-100 text-purple-700",
  "bg-rose-100 text-rose-700",
];

export function MataKuliahCard({ mataKuliah, index = 0 }: MataKuliahCardProps) {
  const colorClass = avatarColors[index % avatarColors.length];
  const initials = getInitials(mataKuliah.nama);

  return (
    <Link
      href={ROUTES.mataKuliahDetail(mataKuliah.slug)}
      className="block bg-white rounded-2xl border border-slate-200 shadow-[0_1px_2px_rgba(15,23,42,0.04)] p-4 md:p-6 card-hover group"
      aria-label={`Lihat mata kuliah ${mataKuliah.nama}`}
    >
      <div className="flex items-start gap-4">
        {/* Avatar */}
        <div
          className={`w-12 h-12 rounded-full flex items-center justify-center text-sm font-bold shrink-0 ${colorClass}`}
          aria-hidden="true"
        >
          {initials}
        </div>

        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-slate-900 text-base leading-snug group-hover:text-blue-600 transition-colors line-clamp-2">
            {mataKuliah.nama}
          </h3>

          {mataKuliah.deskripsi && (
            <p className="text-slate-600 text-sm mt-1 line-clamp-2 leading-relaxed">
              {mataKuliah.deskripsi}
            </p>
          )}

          <div className="mt-3">
            <Badge variant="default">
              {mataKuliah.question_count ?? 0} soal
            </Badge>
          </div>
        </div>
      </div>
    </Link>
  );
}
