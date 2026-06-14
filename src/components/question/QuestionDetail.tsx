"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import type { Question } from "@/types";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { DIFFICULTY_LABELS } from "@/lib/constants";
import { formatDate } from "@/lib/utils/helpers";
import { useCamouflage } from "@/lib/context/CamouflageContext";

interface QuestionDetailProps {
  question: Question;
}

export function QuestionDetail({ question }: QuestionDetailProps) {
  const [showAnswer, setShowAnswer] = useState(false);
  const { isCamouflage } = useCamouflage();

  if (isCamouflage) {
    const isEssay = !question.options || question.options.length === 0;
    return (
      <div className="font-sans text-[13px] text-black">
        {/* TCExam Pelaksanaan Test Header */}
        <div className="mb-4">
          <h2 className="text-[15px] font-bold text-black font-sans leading-tight">
            Detail Soal: UTS 25/26 - {question.mata_kuliah?.nama || "Jaringan Komputer"} - SIB-2C
          </h2>
          <span className="text-[#1A477C] hover:underline cursor-pointer block mt-1 text-[12px] font-semibold">
            informasi
          </span>
        </div>

        <div className="border border-[#AAAAAA] bg-[#FCFCFC] p-5 shadow-sm">
          {/* Question metadata row in simple text */}
          <div className="text-[11px] text-[#666666] mb-3 flex items-center justify-between border-b border-[#E0E0E0] pb-1 font-mono">
            <span>Soal ID: {question.id} | Kesulitan: {question.difficulty || "Sedang"}</span>
            {question.tags.length > 0 && <span>Tags: {question.tags.join(", ")}</span>}
          </div>

          {/* Question content */}
          <div className="mb-4 border border-[#CCCCCC] p-4 bg-[#F8F9FA] rounded-none">
            <p className="font-sans font-medium leading-relaxed text-[#222222]">
              {question.question}
            </p>
          </div>

          {/* Options / Answer */}
          <div className="mb-4 space-y-2">
            {!isEssay && question.options && (
              <div className="space-y-1.5 font-sans">
                {question.options.map((opt, oIdx) => {
                  const isCorrect = opt.key === question.answer;
                  return (
                    <label key={opt.key} className="flex items-start gap-2 cursor-pointer py-1 hover:bg-[#F0F0F0] px-1 transition-colors">
                      <input
                        type="radio"
                        name={`q-${question.id}`}
                        checked={isCorrect}
                        readOnly
                        className="mt-0.5 pointer-events-none"
                      />
                      <span className="text-black">
                        {oIdx + 1}. {opt.key} - {opt.text}
                      </span>
                      {isCorrect && <span className="text-green-600 font-bold ml-1 text-xs">✓</span>}
                    </label>
                  );
                })}
              </div>
            )}

            {isEssay && (
              <div className="space-y-2">
                <div className="text-[11px] text-[#666666] font-semibold uppercase font-mono">Kunci Jawaban:</div>
                <textarea
                  value={question.answer}
                  readOnly
                  rows={3}
                  className="w-full p-2 bg-[#F5F5F5] border border-[#CCCCCC] font-sans text-xs focus:outline-none rounded-none text-black"
                />
              </div>
            )}
          </div>

          {/* Retromenu buttons & Explanation toggler */}
          <div className="flex items-center justify-between mt-4 pt-3 border-t border-[#E0E0E0]">
            <div className="flex gap-1">
              <button className="px-3 py-1 bg-[#EEEEEE] border border-[#999999] hover:bg-[#DDDDDD] text-xs font-mono text-black rounded-none">
                &lt; sebelumnya
              </button>
              <button
                onClick={() => setShowAnswer(!showAnswer)}
                className="px-3 py-1 bg-[#FFA726] border border-[#E68A00] hover:bg-[#FB8C00] text-xs font-mono text-black font-semibold rounded-none"
              >
                (1) konfirmasi
              </button>
              <button className="px-3 py-1 bg-[#EEEEEE] border border-[#999999] hover:bg-[#DDDDDD] text-xs font-mono text-black rounded-none">
                berikutnya &gt;
              </button>
            </div>

            {question.explanation && (
              <button
                onClick={() => setShowAnswer(!showAnswer)}
                className="text-xs text-[#1A477C] hover:underline font-mono"
              >
                {showAnswer ? "[Sembunyikan Pembahasan]" : "[Tampilkan Pembahasan]"}
              </button>
            )}
          </div>

          {/* Expanded Explanation */}
          {showAnswer && question.explanation && (
            <div className="mt-4 p-3 border border-dashed border-blue-400 bg-blue-50/50 text-xs font-sans text-[#333333] leading-relaxed">
              <div className="font-semibold text-blue-800 mb-1 font-mono">Pembahasan / Catatan:</div>
              <p>{question.explanation}</p>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Question Card */}
      <Card>
        {/* Meta */}
        <div className="flex items-center gap-2 flex-wrap mb-4">
          {question.mata_kuliah && (
            <Badge variant="default">{question.mata_kuliah.nama}</Badge>
          )}
          {question.difficulty && (
            <Badge variant={question.difficulty as "easy" | "medium" | "hard"}>
              {DIFFICULTY_LABELS[question.difficulty]}
            </Badge>
          )}
          {question.tags.map((tag) => (
            <span
              key={tag}
              className="text-[12px] text-blue-600 bg-blue-50 rounded-full px-2.5 py-0.5 font-medium"
            >
              #{tag}
            </span>
          ))}
        </div>

        {/* Question text */}
        <div className="prose-question mb-6">
          <h1 className="text-lg font-semibold text-slate-900 leading-relaxed">
            {question.question}
          </h1>
        </div>

        {/* Options */}
        {question.options && question.options.length > 0 && (
          <div className="space-y-2.5">
            {question.options.map((opt) => {
              const isCorrect = opt.key === question.answer;
              const isRevealed = showAnswer && isCorrect;

              return (
                <div
                  key={opt.key}
                  className={[
                    "flex items-start gap-3 p-3.5 rounded-xl border transition-colors",
                    isRevealed
                      ? "border-green-200 bg-green-50"
                      : "border-slate-200 bg-white",
                  ].join(" ")}
                  aria-label={isRevealed ? `Opsi ${opt.key} — Jawaban benar` : `Opsi ${opt.key}`}
                >
                  <span
                    className={[
                      "w-7 h-7 rounded-full flex items-center justify-center text-sm font-bold shrink-0",
                      isRevealed
                        ? "bg-green-500 text-white"
                        : "bg-slate-100 text-slate-600",
                    ].join(" ")}
                    aria-hidden="true"
                  >
                    {opt.key}
                  </span>
                  <span className="text-slate-900 text-sm leading-relaxed pt-0.5">
                    {opt.text}
                  </span>
                </div>
              );
            })}
          </div>
        )}

        {/* Toggle answer button */}
        <div className="mt-6 flex justify-center">
          <Button
            variant={showAnswer ? "secondary" : "primary"}
            onClick={() => setShowAnswer(!showAnswer)}
            aria-expanded={showAnswer}
          >
            {showAnswer ? (
              <>
                <ChevronUp size={16} aria-hidden="true" />
                Sembunyikan Jawaban
              </>
            ) : (
              <>
                <ChevronDown size={16} aria-hidden="true" />
                Lihat Jawaban
              </>
            )}
          </Button>
        </div>
      </Card>

      {/* Answer & Explanation */}
      {showAnswer && (
        <AnswerKey
          answer={question.answer}
          explanation={question.explanation}
          isEssay={!question.options || question.options.length === 0}
        />
      )}

      {/* Meta footer */}
      <p className="text-xs text-slate-400 text-center">
        Ditambahkan oleh <span className="font-medium">{question.created_by}</span>
        {" • "}
        <time dateTime={question.created_at}>{formatDate(question.created_at)}</time>
      </p>
    </div>
  );
}

interface AnswerKeyProps {
  answer: string;
  explanation: string | null | undefined;
  isEssay?: boolean;
}

export function AnswerKey({ answer, explanation, isEssay = false }: AnswerKeyProps) {
  return (
    <Card className="border-blue-100 bg-blue-50/50">
      <h2 className="text-base font-semibold text-slate-900 mb-3">
        {isEssay ? "Kunci Jawaban & Pembahasan" : "Kunci Jawaban"}
      </h2>

      {!isEssay && (
        <div className="flex items-center gap-2 mb-4">
          <span className="text-sm text-slate-600">Jawaban:</span>
          <Badge variant="success" className="text-sm font-bold">
            {answer}
          </Badge>
        </div>
      )}

      {isEssay && (
        <div className="p-3 rounded-xl bg-white border border-blue-200 mb-4">
          <p className="text-sm text-slate-900 leading-relaxed">{answer}</p>
        </div>
      )}

      {explanation && (
        <div>
          <h3 className="text-[13px] font-semibold text-slate-700 mb-2">Pembahasan:</h3>
          <div className="prose-question">
            <p className="text-sm text-slate-700 leading-relaxed">{explanation}</p>
          </div>
        </div>
      )}

      {!explanation && (
        <p className="text-sm text-slate-400 italic">Belum ada pembahasan untuk soal ini.</p>
      )}
    </Card>
  );
}

