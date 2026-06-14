"use client";

import { useState, useEffect, useCallback } from "react";
import type { Question } from "@/types";
import { localGetQuestionsByMataKuliah, localUpsertQuestion } from "@/lib/storage/local-db";

/**
 * Hook for managing local questions from IndexedDB
 */
export function useLocalQuestions(mataKuliahId?: string) {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);

  const loadQuestions = useCallback(async () => {
    if (!mataKuliahId) {
      setQuestions([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const data = await localGetQuestionsByMataKuliah(mataKuliahId);
      setQuestions(data);
    } finally {
      setLoading(false);
    }
  }, [mataKuliahId]);

  useEffect(() => {
    void loadQuestions();
  }, [loadQuestions]);

  const addQuestion = useCallback(
    async (question: Question) => {
      await localUpsertQuestion(question);
      setQuestions((prev) => [question, ...prev]);
    },
    []
  );

  return { questions, loading, refetch: loadQuestions, addQuestion };
}
