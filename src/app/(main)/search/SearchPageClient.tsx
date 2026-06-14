"use client";

import { useState, useEffect, useCallback } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Filter, SortAsc } from "lucide-react";
import type { Question, SearchFilters, Difficulty } from "@/types";
import { QuestionCard } from "@/components/question/QuestionCard";
import { SearchBar } from "@/components/search/SearchBar";
import { SkeletonCard } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { Select } from "@/components/ui/Select";
import { Badge } from "@/components/ui/Badge";
import { useOnlineStatus } from "@/lib/hooks/use-online-status";
import { smartSearch } from "@/lib/services/search.service";

const SORT_OPTIONS = [
  { value: "newest", label: "Terbaru" },
  { value: "oldest", label: "Terlama" },
  { value: "alphabetical", label: "Alfabetis" },
];

const DIFFICULTY_OPTIONS = [
  { value: "", label: "Semua Kesulitan" },
  { value: "easy", label: "Mudah" },
  { value: "medium", label: "Menengah" },
  { value: "hard", label: "Sulit" },
];

export function SearchPageClient() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const isOnline = useOnlineStatus();

  const [questions, setQuestions] = useState<Question[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [isOffline, setIsOffline] = useState(false);
  const [sort, setSort] = useState<SearchFilters["sort"]>("newest");
  const [difficulty, setDifficulty] = useState<Difficulty | "">("");

  const query = searchParams.get("q") ?? "";

  const doSearch = useCallback(
    async (q: string, s: SearchFilters["sort"], d: Difficulty | "") => {
      if (!q.trim() && !d) {
        setQuestions([]);
        setTotal(0);
        return;
      }
      setLoading(true);
      try {
        const result = await smartSearch(
          {
            query: q,
            sort: s,
            difficulty: d || undefined,
            page: 1,
            limit: 20,
          },
          isOnline
        );
        setQuestions(result.data);
        setTotal(result.total);
        setIsOffline(result.isOffline);
      } finally {
        setLoading(false);
      }
    },
    [isOnline]
  );

  useEffect(() => {
    void doSearch(query, sort, difficulty);
  }, [query, sort, difficulty, doSearch]);

  const handleSearch = (q: string) => {
    router.push(`/search?q=${encodeURIComponent(q)}`);
  };

  return (
    <div className="max-w-screen-xl mx-auto px-4 md:px-8 py-8">
      <h1 className="text-2xl md:text-3xl font-bold text-slate-900 mb-6">Pencarian Soal</h1>

      {/* Search bar */}
      <SearchBar
        defaultValue={query}
        onSearch={handleSearch}
        size="lg"
        autoFocus
        className="mb-6"
      />

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-6 items-center">
        <div className="flex items-center gap-1.5 text-sm text-slate-600">
          <Filter size={16} aria-hidden="true" />
          Filter:
        </div>
        <div className="w-44">
          <Select
            id="difficulty-filter"
            options={DIFFICULTY_OPTIONS}
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value as Difficulty | "")}
          />
        </div>
        <div className="flex items-center gap-1.5 text-sm text-slate-600 ml-2">
          <SortAsc size={16} aria-hidden="true" />
          Urutkan:
        </div>
        <div className="w-44">
          <Select
            id="sort-filter"
            options={SORT_OPTIONS}
            value={sort}
            onChange={(e) => setSort(e.target.value as SearchFilters["sort"])}
          />
        </div>
      </div>

      {/* Offline indicator */}
      {isOffline && (
        <div className="mb-4 p-3 rounded-xl bg-amber-50 border border-amber-200 text-sm text-amber-700 flex items-center gap-2">
          ⚡ Menampilkan hasil dari penyimpanan lokal (mode offline)
        </div>
      )}

      {/* Results */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : questions.length === 0 && query ? (
        <EmptyState
          title={`Tidak ditemukan hasil untuk "${query}"`}
          description="Coba kata kunci lain atau kurangi filter."
          action={{
            label: "Reset Filter",
            onClick: () => {
              setDifficulty("");
              setSort("newest");
            },
          }}
        />
      ) : questions.length === 0 ? (
        <div className="text-center py-16 text-slate-400 text-sm">
          Ketik kata kunci untuk mencari soal...
        </div>
      ) : (
        <>
          <p className="text-sm text-slate-500 mb-4">
            {total} hasil ditemukan untuk &ldquo;{query}&rdquo;
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {questions.map((q) => (
              <QuestionCard key={q.id} question={q} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
