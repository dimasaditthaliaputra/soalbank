import Link from "next/link";
import type { Question } from "@/types";
import { Badge } from "@/components/ui/Badge";
import { ROUTES, DIFFICULTY_LABELS } from "@/lib/constants";
import { formatDate, truncate } from "@/lib/utils/helpers";

interface QuestionCardProps {
  question: Question;
  showMataKuliah?: boolean;
}

const difficultyVariant = {
  easy: "easy" as const,
  medium: "medium" as const,
  hard: "hard" as const,
};

const syncVariant = {
  synced: "success" as const,
  pending: "warning" as const,
  conflict: "error" as const,
};

export function QuestionCard({ question, showMataKuliah = true }: QuestionCardProps) {
  const slug = question.mata_kuliah?.slug ?? "";
  const href = slug ? ROUTES.soalDetail(slug, question.id) : "#";

  return (
    <Link
      href={href}
      className="block bg-white rounded-2xl border border-slate-200 shadow-[0_1px_2px_rgba(15,23,42,0.04)] p-4 md:p-5 card-hover group"
      aria-label={`Lihat soal: ${truncate(question.question, 80)}`}
    >
      {/* Top row */}
      <div className="flex items-center gap-2 mb-2 flex-wrap">
        {showMataKuliah && question.mata_kuliah && (
          <Badge variant="default">{question.mata_kuliah.nama}</Badge>
        )}
        {question.difficulty && (
          <Badge variant={difficultyVariant[question.difficulty]}>
            {DIFFICULTY_LABELS[question.difficulty]}
          </Badge>
        )}
        {/* Sync status — shown only if not synced */}
        {question.sync_status !== "synced" && (
          <Badge variant={syncVariant[question.sync_status] ?? "warning"} className="ml-auto">
            ● {question.sync_status === "pending" ? "Pending" : "Konflik"}
          </Badge>
        )}
      </div>

      {/* Question text */}
      <p className="text-slate-900 text-sm font-medium line-clamp-2 leading-relaxed group-hover:text-blue-600 transition-colors">
        {question.question}
      </p>

      {/* Tags + date */}
      <div className="flex items-center gap-2 mt-3 flex-wrap">
        <div className="flex items-center gap-1.5 flex-wrap flex-1">
          {question.tags.slice(0, 3).map((tag) => (
            <span
              key={tag}
              className="text-[11px] text-blue-600 bg-blue-50 rounded-full px-2 py-0.5 font-medium"
            >
              #{tag}
            </span>
          ))}
          {question.tags.length > 3 && (
            <span className="text-[11px] text-slate-400">+{question.tags.length - 3}</span>
          )}
        </div>
        <time
          dateTime={question.created_at}
          className="text-[11px] text-slate-400 shrink-0"
        >
          {formatDate(question.created_at)}
        </time>
      </div>
    </Link>
  );
}
