/**
 * Question Repository — data access abstraction layer
 */
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  getQuestionsByMataKuliah,
  getQuestionById,
  createQuestion,
  upsertQuestion,
  searchQuestions,
} from "@/lib/supabase/queries/questions";
import {
  getLocalQuestionsByMataKuliah,
  getLocalQuestionById,
  getLocalQuestions,
} from "@/lib/utils/local-json-db";
import type { Question, SearchFilters } from "@/types";
import { DEFAULT_PAGE_SIZE } from "@/lib/constants";
import { generateId } from "@/lib/utils/helpers";

export const questionRepository = {
  /**
   * Get questions for a mata kuliah (server-side)
   */
  async getByMataKuliah(
    mataKuliahId: string,
    page = 1,
    limit = DEFAULT_PAGE_SIZE
  ): Promise<{ data: Question[]; total: number }> {
    if (process.env.NEXT_PUBLIC_USE_LOCAL_JSON === "true") {
      return getLocalQuestionsByMataKuliah(mataKuliahId, page, limit);
    }
    const client = await createSupabaseServerClient();
    return getQuestionsByMataKuliah(client, mataKuliahId, page, limit);
  },

  /**
   * Get by ID (server-side)
   */
  async getById(id: string): Promise<Question | null> {
    if (process.env.NEXT_PUBLIC_USE_LOCAL_JSON === "true") {
      return getLocalQuestionById(id);
    }
    const client = await createSupabaseServerClient();
    return getQuestionById(client, id);
  },

  /**
   * Create new question (server-side)
   */
  async create(
    payload: Omit<Question, "id" | "created_at" | "updated_at" | "search_vector" | "mata_kuliah">
  ): Promise<Question> {
    if (process.env.NEXT_PUBLIC_USE_LOCAL_JSON === "true") {
      const now = new Date().toISOString();
      return {
        ...payload,
        id: generateId(),
        sync_status: "synced",
        created_at: now,
        updated_at: now,
      };
    }
    const client = await createSupabaseServerClient();
    return createQuestion(client, payload);
  },

  /**
   * Upsert (for sync) — server-side
   */
  async upsert(
    payload: Omit<Question, "created_at" | "updated_at" | "search_vector" | "mata_kuliah">
  ): Promise<Question> {
    if (process.env.NEXT_PUBLIC_USE_LOCAL_JSON === "true") {
      const now = new Date().toISOString();
      return {
        ...payload,
        id: payload.id || generateId(),
        sync_status: "synced",
        created_at: now,
        updated_at: now,
      };
    }
    const client = await createSupabaseServerClient();
    return upsertQuestion(client, payload);
  },

  /**
   * Full text search (server-side)
   */
  async search(filters: SearchFilters): Promise<{ data: Question[]; total: number }> {
    if (process.env.NEXT_PUBLIC_USE_LOCAL_JSON === "true") {
      return getLocalQuestions(filters);
    }
    const client = await createSupabaseServerClient();
    return searchQuestions(client, filters);
  },
};

