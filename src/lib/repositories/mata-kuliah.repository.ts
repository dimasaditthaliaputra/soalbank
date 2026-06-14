/**
 * Mata Kuliah Repository — data access abstraction layer
 * Service layer calls this, not Supabase directly
 */
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  getMataKuliahList,
  getMataKuliahBySlug,
  createMataKuliah,
  upsertMataKuliah,
} from "@/lib/supabase/queries/mata-kuliah";
import {
  getLocalMataKuliahList,
  getLocalMataKuliahBySlug,
} from "@/lib/utils/local-json-db";
import type { MataKuliah } from "@/types";
import { DEFAULT_PAGE_SIZE } from "@/lib/constants";
import { generateId } from "@/lib/utils/helpers";

export const mataKuliahRepository = {
  /**
   * Get paginated list (server-side)
   */
  async getList(page = 1, limit = DEFAULT_PAGE_SIZE): Promise<{ data: MataKuliah[]; total: number }> {
    if (process.env.NEXT_PUBLIC_USE_LOCAL_JSON === "true") {
      return getLocalMataKuliahList(page, limit);
    }
    const client = await createSupabaseServerClient();
    return getMataKuliahList(client, page, limit);
  },

  /**
   * Get by slug (server-side)
   */
  async getBySlug(slug: string): Promise<MataKuliah | null> {
    if (process.env.NEXT_PUBLIC_USE_LOCAL_JSON === "true") {
      return getLocalMataKuliahBySlug(slug);
    }
    const client = await createSupabaseServerClient();
    return getMataKuliahBySlug(client, slug);
  },

  /**
   * Create new mata kuliah (server-side)
   */
  async create(
    payload: Omit<MataKuliah, "id" | "created_at" | "updated_at" | "question_count">
  ): Promise<MataKuliah> {
    if (process.env.NEXT_PUBLIC_USE_LOCAL_JSON === "true") {
      const now = new Date().toISOString();
      return {
        ...payload,
        id: generateId(),
        created_at: now,
        updated_at: now,
        question_count: 0,
      };
    }
    const client = await createSupabaseServerClient();
    return createMataKuliah(client, payload);
  },

  /**
   * Upsert (for sync) — server-side
   */
  async upsert(
    payload: Omit<MataKuliah, "created_at" | "updated_at" | "question_count">
  ): Promise<MataKuliah> {
    if (process.env.NEXT_PUBLIC_USE_LOCAL_JSON === "true") {
      const now = new Date().toISOString();
      return {
        ...payload,
        id: payload.id || generateId(),
        created_at: now,
        updated_at: now,
        question_count: 0,
      };
    }
    const client = await createSupabaseServerClient();
    return upsertMataKuliah(client, payload);
  },
};

