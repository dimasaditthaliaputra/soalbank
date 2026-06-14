"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import type { Question } from "@/types";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { DIFFICULTY_LABELS, DIFFICULTY_COLORS } from "@/lib/constants";
import { formatDate } from "@/lib/utils/helpers";

interface QuestionDetailProps {
  question: Question;
}

export function QuestionDetail({ question }: QuestionDetailProps) {
  const [showAnswer, setShowAnswer] = useState(false);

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
