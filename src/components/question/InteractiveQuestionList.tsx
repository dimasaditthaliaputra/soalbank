"use client";

import { useState, useMemo } from "react";
import { Search, X, BookOpen, CheckCircle2, AlertCircle } from "lucide-react";
import type { Question } from "@/types";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { DIFFICULTY_LABELS } from "@/lib/constants";
import { formatDate } from "@/lib/utils/helpers";
import { useCamouflage } from "@/lib/context/CamouflageContext";

interface InteractiveQuestionListProps {
  initialQuestions: Question[];
}

export function InteractiveQuestionList({ initialQuestions }: InteractiveQuestionListProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const { isCamouflage } = useCamouflage();
  const [expandedExplanations, setExpandedExplanations] = useState<Record<string, boolean>>({});

  const toggleExplanation = (id: string) => {
    setExpandedExplanations((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const filteredQuestions = useMemo(() => {
    if (!searchQuery.trim()) return initialQuestions;
    const query = searchQuery.toLowerCase();
    return initialQuestions.filter(
      (q) =>
        q.question.toLowerCase().includes(query) ||
        (q.answer && q.answer.toLowerCase().includes(query)) ||
        (q.explanation && q.explanation.toLowerCase().includes(query)) ||
        q.tags.some((tag) => tag.toLowerCase().includes(query))
    );
  }, [searchQuery, initialQuestions]);

  const difficultyVariant = {
    easy: "easy" as const,
    medium: "medium" as const,
    hard: "hard" as const,
  };

  if (isCamouflage) {
    return (
      <div className="font-sans text-[13px] text-black">
        {/* TCExam Pelaksanaan Test Header */}
        <div className="mb-4">
          <h2 className="text-[15px] font-bold text-black font-sans leading-tight">
            Pelaksanaan Test: UTS 25/26 - {initialQuestions[0]?.mata_kuliah?.nama || "Jaringan Komputer"} - SIB-2C
          </h2>
          <span className="text-[#1A477C] hover:underline cursor-pointer block mt-1 text-[12px] font-semibold">
            informasi
          </span>
        </div>

        {/* Retro Styled Search Bar inside content */}
        <div className="mb-6 flex items-center gap-2">
          <span className="font-semibold text-xs font-mono">Cari Soal:</span>
          <div className="relative flex-1 max-w-[300px]">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="kata kunci..."
              className="w-full px-2 py-1.5 bg-white border border-[#AAAAAA] text-black rounded-none text-xs focus:outline-none focus:border-[#FFA726] font-mono"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-2 top-1.5 text-[#666666] hover:text-black font-mono text-[10px]"
              >
                [x]
              </button>
            )}
          </div>
          <span className="text-[11px] text-[#666666] font-mono">
            (Menampilkan {filteredQuestions.length} dari {initialQuestions.length})
          </span>
        </div>

        {/* Question list styled like TCExam boxes */}
        <div className="space-y-6">
          {filteredQuestions.map((q, idx) => {
            const isEssay = !q.options || q.options.length === 0;
            return (
              <div key={q.id} className="border border-[#AAAAAA] bg-[#FCFCFC] p-5 shadow-sm">
                {/* Question metadata row in simple text */}
                <div className="text-[11px] text-[#666666] mb-3 flex items-center justify-between border-b border-[#E0E0E0] pb-1 font-mono">
                  <span>Soal #{idx + 1} | Kesulitan: {q.difficulty || "Sedang"}</span>
                  {q.tags.length > 0 && <span>Tags: {q.tags.join(", ")}</span>}
                </div>

                {/* Question content */}
                <div className="mb-4 border border-[#CCCCCC] p-4 bg-[#F8F9FA] rounded-none">
                  <p className="font-sans font-medium leading-relaxed text-[#222222]">
                    {q.question}
                  </p>
                </div>

                {/* Options / Answer */}
                <div className="mb-4 space-y-2">
                  {!isEssay && q.options && (
                    <div className="space-y-1.5 font-sans">
                      {q.options.map((opt, oIdx) => {
                        const isCorrect = opt.key === q.answer;
                        return (
                          <label key={opt.key} className="flex items-start gap-2 cursor-pointer py-1 hover:bg-[#F0F0F0] px-1 transition-colors">
                            <input
                              type="radio"
                              name={`q-${q.id}`}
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
                        value={q.answer}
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
                      onClick={() => toggleExplanation(q.id)}
                      className="px-3 py-1 bg-[#FFA726] border border-[#E68A00] hover:bg-[#FB8C00] text-xs font-mono text-black font-semibold rounded-none"
                    >
                      (1) konfirmasi
                    </button>
                    <button className="px-3 py-1 bg-[#EEEEEE] border border-[#999999] hover:bg-[#DDDDDD] text-xs font-mono text-black rounded-none">
                      berikutnya &gt;
                    </button>
                  </div>

                  {q.explanation && (
                    <button
                      onClick={() => toggleExplanation(q.id)}
                      className="text-xs text-[#1A477C] hover:underline font-mono"
                    >
                      {expandedExplanations[q.id] ? "[Sembunyikan Pembahasan]" : "[Tampilkan Pembahasan]"}
                    </button>
                  )}
                </div>

                {/* Expanded Explanation */}
                {expandedExplanations[q.id] && q.explanation && (
                  <div className="mt-4 p-3 border border-dashed border-blue-400 bg-blue-50/50 text-xs font-sans text-[#333333] leading-relaxed">
                    <div className="font-semibold text-blue-800 mb-1 font-mono">Pembahasan / Catatan:</div>
                    <p>{q.explanation}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Orange warning bar similar to screen */}
        <div className="mt-6 bg-[#FFA726] text-black px-4 py-2 border-l-4 border-[#E68A00] font-semibold text-xs font-sans">
          Halaman ini membolehkan anda untuk melaksanakan test yang dipilih.
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Search Input Bar */}
      <div className="relative flex items-center">
        <div className="absolute left-4 text-slate-400 pointer-events-none">
          <Search size={18} />
        </div>
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Cari kata kunci soal, jawaban, pembahasan, atau tag..."
          className="w-full bg-white border border-slate-200 text-slate-900 rounded-2xl pl-11 pr-10 py-3.5 text-sm font-medium shadow-[0_1px_2px_rgba(15,23,42,0.04)] focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all placeholder:text-slate-400"
        />
        {searchQuery && (
          <button
            onClick={() => setSearchQuery("")}
            className="absolute right-4 text-slate-400 hover:text-slate-600 transition-colors"
            aria-label="Hapus pencarian"
          >
            <X size={16} />
          </button>
        )}
      </div>

      {/* Result Meta */}
      <div className="flex items-center justify-between text-xs md:text-sm text-slate-500 px-1">
        <span>
          Menampilkan <strong>{filteredQuestions.length}</strong> dari <strong>{initialQuestions.length}</strong> soal tersedia
        </span>
        {searchQuery && (
          <button
            onClick={() => setSearchQuery("")}
            className="text-blue-600 hover:underline font-medium"
          >
            Reset filter
          </button>
        )}
      </div>

      {/* Question List */}
      {filteredQuestions.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-3xl border border-slate-200 shadow-[0_1px_2px_rgba(15,23,42,0.04)] p-8">
          <div className="w-12 h-12 bg-slate-50 text-slate-400 rounded-full flex items-center justify-center mx-auto mb-3">
            <BookOpen size={20} />
          </div>
          <h3 className="text-sm font-semibold text-slate-900">Soal tidak ditemukan</h3>
          <p className="text-xs text-slate-500 mt-1">
            Cobalah cari kata kunci lain atau bersihkan filter pencarian Anda.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {filteredQuestions.map((q, idx) => {
            const isEssay = !q.options || q.options.length === 0;

            return (
              <Card
                key={q.id}
                className="bg-white rounded-3xl border border-slate-200 shadow-[0_2px_8px_rgba(15,23,42,0.02)] p-6 transition-all hover:border-slate-300 relative"
              >
                {/* Meta Header */}
                <div className="flex items-center gap-2 flex-wrap mb-4">
                  <span className="text-xs font-semibold text-slate-400 bg-slate-100 px-2.5 py-1 rounded-lg">
                    No. {idx + 1}
                  </span>
                  {q.difficulty && (
                    <Badge variant={difficultyVariant[q.difficulty]}>
                      {DIFFICULTY_LABELS[q.difficulty]}
                    </Badge>
                  )}
                  {q.tags.map((tag) => (
                    <span
                      key={tag}
                      className="text-[11px] text-blue-600 bg-blue-50/70 rounded-full px-2.5 py-0.5 font-medium"
                    >
                      #{tag}
                    </span>
                  ))}
                  <time className="text-[11px] text-slate-400 ml-auto hidden sm:inline-block">
                    {formatDate(q.created_at)}
                  </time>
                </div>

                {/* Question Area */}
                <div className="mb-5">
                  <h3 className="text-base font-semibold text-slate-950 leading-relaxed">
                    {q.question}
                  </h3>
                </div>

                {/* Answer Area */}
                <div className="space-y-4">
                  {/* Options (if multiple choice) */}
                  {!isEssay && q.options && (
                    <div className="space-y-2 mb-4">
                      {q.options.map((opt) => {
                        const isCorrect = opt.key === q.answer;
                        return (
                          <div
                            key={opt.key}
                            className={`flex items-start gap-3 p-3 rounded-xl border ${
                              isCorrect
                                ? "border-green-200 bg-green-50/50"
                                : "border-slate-100 bg-white"
                            }`}
                          >
                            <span
                              className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                                isCorrect
                                  ? "bg-green-500 text-white"
                                  : "bg-slate-100 text-slate-600"
                              }`}
                            >
                              {opt.key}
                            </span>
                            <span className="text-slate-800 text-sm leading-relaxed">
                              {opt.text}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Essay Answer Display */}
                  {isEssay && (
                    <div className="p-4 rounded-2xl bg-emerald-50/40 border border-emerald-100/80">
                      <div className="flex items-center gap-2 mb-2 text-emerald-700 font-semibold text-sm">
                        <CheckCircle2 size={16} />
                        <h4>Kunci Jawaban</h4>
                      </div>
                      <p className="text-slate-900 text-sm leading-relaxed font-medium">
                        {q.answer}
                      </p>
                    </div>
                  )}

                  {/* Explanation Area */}
                  {q.explanation && (
                    <div className="p-4 rounded-2xl bg-blue-50/30 border border-blue-100/60">
                      <div className="flex items-center gap-2 mb-2 text-blue-700 font-semibold text-sm">
                        <AlertCircle size={16} />
                        <h4>Pembahasan</h4>
                      </div>
                      <p className="text-slate-700 text-sm leading-relaxed">
                        {q.explanation}
                      </p>
                    </div>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

