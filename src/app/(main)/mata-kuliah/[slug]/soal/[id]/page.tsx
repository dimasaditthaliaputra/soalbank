import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { questionRepository } from "@/lib/repositories/question.repository";
import { mataKuliahRepository } from "@/lib/repositories/mata-kuliah.repository";
import { QuestionDetail } from "@/components/question/QuestionDetail";
import { ROUTES } from "@/lib/constants";
import { truncate } from "@/lib/utils/helpers";

interface Props {
  params: Promise<{ slug: string; id: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const question = await questionRepository.getById(id);
  if (!question) return { title: "Soal Tidak Ditemukan" };
  return {
    title: truncate(question.question, 60),
    description: `Soal dari ${question.mata_kuliah?.nama ?? "SoalBank"}. Kunci jawaban: ${question.answer}`,
  };
}

export default async function SoalDetailPage({ params }: Props) {
  const { slug, id } = await params;

  const [question, mataKuliah] = await Promise.all([
    questionRepository.getById(id),
    mataKuliahRepository.getBySlug(slug),
  ]);

  if (!question || !mataKuliah) notFound();

  // Attach mata kuliah info if not already present
  const questionWithMK = {
    ...question,
    mata_kuliah: question.mata_kuliah ?? {
      id: mataKuliah.id,
      slug: mataKuliah.slug,
      nama: mataKuliah.nama,
    },
  };

  return (
    <div className="max-w-3xl mx-auto px-4 md:px-8 py-8">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-6">
        <ol className="flex items-center gap-2 text-sm text-slate-500 flex-wrap">
          <li>
            <Link href={ROUTES.mataKuliah} className="hover:text-blue-600 transition-colors">
              Mata Kuliah
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link
              href={ROUTES.mataKuliahDetail(slug)}
              className="hover:text-blue-600 transition-colors flex items-center gap-1"
            >
              {mataKuliah.nama}
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li className="text-slate-900 font-medium truncate max-w-xs" aria-current="page">
            Soal
          </li>
        </ol>
      </nav>

      <QuestionDetail question={questionWithMK} />

      {/* Back link */}
      <div className="mt-8 text-center">
        <Link
          href={ROUTES.mataKuliahDetail(slug)}
          className="inline-flex items-center gap-2 text-sm text-blue-600 hover:underline"
        >
          <ChevronLeft size={16} aria-hidden="true" />
          Kembali ke {mataKuliah.nama}
        </Link>
      </div>
    </div>
  );
}
