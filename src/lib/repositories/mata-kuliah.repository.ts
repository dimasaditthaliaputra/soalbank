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
import type { MataKuliah } from "@/types";
import { DEFAULT_PAGE_SIZE } from "@/lib/constants";

export const mataKuliahRepository = {
  /**
   * Get paginated list (server-side)
   */
  async getList(page = 1, limit = DEFAULT_PAGE_SIZE): Promise<{ data: MataKuliah[]; total: number }> {
    const client = await createSupabaseServerClient();
    return getMataKuliahList(client, page, limit);
  },

  /**
   * Get by slug (server-side)
   */
  async getBySlug(slug: string): Promise<MataKuliah | null> {
    const client = await createSupabaseServerClient();
    return getMataKuliahBySlug(client, slug);
  },

  /**
   * Create new mata kuliah (server-side)
   */
  async create(
    payload: Omit<MataKuliah, "id" | "created_at" | "updated_at" | "question_count">
  ): Promise<MataKuliah> {
    const client = await createSupabaseServerClient();
    return createMataKuliah(client, payload);
  },

  /**
   * Upsert (for sync) — server-side
   */
  async upsert(
    payload: Omit<MataKuliah, "created_at" | "updated_at" | "question_count">
  ): Promise<MataKuliah> {
    const client = await createSupabaseServerClient();
    return upsertMataKuliah(client, payload);
  },
};
