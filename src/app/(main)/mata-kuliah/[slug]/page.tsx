import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Plus, ChevronLeft, BookOpen } from "lucide-react";
import { mataKuliahRepository } from "@/lib/repositories/mata-kuliah.repository";
import { questionRepository } from "@/lib/repositories/question.repository";
import { InteractiveQuestionList } from "@/components/question/InteractiveQuestionList";
import { SkeletonCard } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { getInitials } from "@/lib/utils/helpers";
import { ROUTES } from "@/lib/constants";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const mk = await mataKuliahRepository.getBySlug(slug);
  if (!mk) return { title: "Tidak Ditemukan" };
  return {
    title: mk.nama,
    description: mk.deskripsi ?? `Soal latihan untuk mata kuliah ${mk.nama}`,
  };
}

async function QuestionList({ mataKuliahId, slug }: { mataKuliahId: string; slug: string }) {
  const { data: questions } = await questionRepository.getByMataKuliah(mataKuliahId, 1, 1000);

  if (questions.length === 0) {
    return (
      <EmptyState
        icon={<BookOpen size={32} aria-hidden="true" />}
        title="Belum ada soal untuk mata kuliah ini."
        description="Jadilah yang pertama menambahkan soal!"
        action={{
          label: "Tambah Soal Pertama",
          href: `${ROUTES.kontribusiSoal}?mata_kuliah_id=${mataKuliahId}`,
        }}
      />
    );
  }

  return <InteractiveQuestionList initialQuestions={questions} />;
}

export default async function MataKuliahDetailPage({ params }: Props) {
  const { slug } = await params;
  const mataKuliah = await mataKuliahRepository.getBySlug(slug);

  if (!mataKuliah) notFound();

  const avatarColors = ["bg-blue-100 text-blue-700", "bg-yellow-100 text-yellow-700"];
  const colorClass = avatarColors[mataKuliah.nama.charCodeAt(0) % 2];

  return (
    <div className="max-w-screen-xl mx-auto px-4 md:px-8 py-8">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-6">
        <ol className="flex items-center gap-2 text-sm text-slate-500">
          <li>
            <Link href={ROUTES.mataKuliah} className="hover:text-blue-600 transition-colors flex items-center gap-1">
              <ChevronLeft size={14} aria-hidden="true" />
              Mata Kuliah
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li className="text-slate-900 font-medium" aria-current="page">
            {mataKuliah.nama}
          </li>
        </ol>
      </nav>

      {/* Header */}
      <div className="flex items-start gap-4 mb-8">
        <div
          className={`w-16 h-16 rounded-2xl flex items-center justify-center text-xl font-bold shrink-0 ${colorClass}`}
          aria-hidden="true"
        >
          {getInitials(mataKuliah.nama)}
        </div>
        <div className="flex-1">
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900 mb-1">
            {mataKuliah.nama}
          </h1>
          {mataKuliah.deskripsi && (
            <p className="text-slate-600 text-sm mb-3">{mataKuliah.deskripsi}</p>
          )}
          <Badge variant="default">{mataKuliah.question_count ?? 0} soal</Badge>
        </div>
        <Link href={`${ROUTES.kontribusiSoal}?mata_kuliah_id=${mataKuliah.id}`}>
          <Button size="sm">
            <Plus size={16} aria-hidden="true" />
            Tambah Soal
          </Button>
        </Link>
      </div>

      {/* Questions */}
      <section aria-labelledby="soal-heading">
        <h2 id="soal-heading" className="text-lg font-semibold text-slate-900 mb-4">
          Daftar Soal
        </h2>
        <Suspense
          fallback={
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <SkeletonCard key={i} />
              ))}
            </div>
          }
        >
          <QuestionList mataKuliahId={mataKuliah.id} slug={slug} />
        </Suspense>
      </section>
    </div>
  );
}
