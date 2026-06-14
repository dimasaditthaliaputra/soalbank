import type { SupabaseClient } from "@supabase/supabase-js";
import type { MataKuliah } from "@/types";
import { DEFAULT_PAGE_SIZE } from "@/lib/constants";

/**
 * Fetch paginated list of mata kuliah with question count
 */
export async function getMataKuliahList(
  client: SupabaseClient,
  page = 1,
  limit = DEFAULT_PAGE_SIZE
): Promise<{ data: MataKuliah[]; total: number }> {
  const from = (page - 1) * limit;
  const to = from + limit - 1;

  const { data, error, count } = await client
    .from("mata_kuliah")
    .select("*, questions(count)", { count: "exact" })
    .order("created_at", { ascending: false })
    .range(from, to);

  if (error) throw error;

  const mapped: MataKuliah[] = (data ?? []).map((item) => ({
    ...item,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    question_count: (item.questions as any)?.[0]?.count ?? 0,
    questions: undefined,
  }));

  return { data: mapped, total: count ?? 0 };
}

/**
 * Fetch a single mata kuliah by slug
 */
export async function getMataKuliahBySlug(
  client: SupabaseClient,
  slug: string
): Promise<MataKuliah | null> {
  const { data, error } = await client
    .from("mata_kuliah")
    .select("*, questions(count)")
    .eq("slug", slug)
    .single();

  if (error) {
    if (error.code === "PGRST116") return null; // not found
    throw error;
  }

  if (!data) return null;

  return {
    ...data,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    question_count: (data.questions as any)?.[0]?.count ?? 0,
    questions: undefined,
  };
}

/**
 * Create a new mata kuliah
 */
export async function createMataKuliah(
  client: SupabaseClient,
  payload: Omit<MataKuliah, "id" | "created_at" | "updated_at" | "question_count">
): Promise<MataKuliah> {
  const { data, error } = await client
    .from("mata_kuliah")
    .insert(payload)
    .select()
    .single();

  if (error) throw error;
  return data;
}

/**
 * Upsert mata kuliah (idempotent for offline sync)
 */
export async function upsertMataKuliah(
  client: SupabaseClient,
  payload: Omit<MataKuliah, "created_at" | "updated_at" | "question_count">
): Promise<MataKuliah> {
  const { data, error } = await client
    .from("mata_kuliah")
    .upsert(payload, { onConflict: "id" })
    .select()
    .single();

  if (error) throw error;
  return data;
}
