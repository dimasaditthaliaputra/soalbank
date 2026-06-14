import type { SupabaseClient } from "@supabase/supabase-js";
import type { Question, SearchFilters } from "@/types";
import { DEFAULT_PAGE_SIZE } from "@/lib/constants";

/**
 * Fetch questions for a specific mata kuliah (paginated)
 */
export async function getQuestionsByMataKuliah(
  client: SupabaseClient,
  mataKuliahId: string,
  page = 1,
  limit = DEFAULT_PAGE_SIZE
): Promise<{ data: Question[]; total: number }> {
  const from = (page - 1) * limit;
  const to = from + limit - 1;

  const { data, error, count } = await client
    .from("questions")
    .select("*, mata_kuliah(id, slug, nama)", { count: "exact" })
    .eq("mata_kuliah_id", mataKuliahId)
    .order("created_at", { ascending: false })
    .range(from, to);

  if (error) throw error;
  return { data: (data as Question[]) ?? [], total: count ?? 0 };
}

/**
 * Fetch a single question by ID
 */
export async function getQuestionById(
  client: SupabaseClient,
  id: string
): Promise<Question | null> {
  const { data, error } = await client
    .from("questions")
    .select("*, mata_kuliah(id, slug, nama)")
    .eq("id", id)
    .single();

  if (error) {
    if (error.code === "PGRST116") return null;
    throw error;
  }
  return data as Question;
}

/**
 * Create a new question
 */
export async function createQuestion(
  client: SupabaseClient,
  payload: Omit<Question, "id" | "created_at" | "updated_at" | "search_vector" | "mata_kuliah">
): Promise<Question> {
  const { data, error } = await client
    .from("questions")
    .insert(payload)
    .select()
    .single();

  if (error) throw error;
  return data as Question;
}

/**
 * Upsert question (idempotent for offline sync)
 */
export async function upsertQuestion(
  client: SupabaseClient,
  payload: Omit<Question, "created_at" | "updated_at" | "search_vector" | "mata_kuliah">
): Promise<Question> {
  const { data, error } = await client
    .from("questions")
    .upsert(payload, { onConflict: "id" })
    .select()
    .single();

  if (error) throw error;
  return data as Question;
}

/**
 * Full text search using search_vector GIN index
 */
export async function searchQuestions(
  client: SupabaseClient,
  filters: SearchFilters
): Promise<{ data: Question[]; total: number }> {
  const { query, mata_kuliah_id, tags, difficulty, sort = "newest", page = 1, limit = DEFAULT_PAGE_SIZE } = filters;
  const from = (page - 1) * limit;
  const to = from + limit - 1;

  let queryBuilder = client
    .from("questions")
    .select("*, mata_kuliah(id, slug, nama)", { count: "exact" });

  if (query?.trim()) {
    queryBuilder = queryBuilder.textSearch("search_vector", query, {
      type: "websearch",
      config: "simple",
    });
  }

  if (mata_kuliah_id) {
    queryBuilder = queryBuilder.eq("mata_kuliah_id", mata_kuliah_id);
  }

  if (difficulty) {
    queryBuilder = queryBuilder.eq("difficulty", difficulty);
  }

  if (tags && tags.length > 0) {
    queryBuilder = queryBuilder.overlaps("tags", tags);
  }

  // Sorting
  if (sort === "newest") {
    queryBuilder = queryBuilder.order("created_at", { ascending: false });
  } else if (sort === "oldest") {
    queryBuilder = queryBuilder.order("created_at", { ascending: true });
  } else if (sort === "alphabetical") {
    queryBuilder = queryBuilder.order("question", { ascending: true });
  }

  const { data, error, count } = await queryBuilder.range(from, to);

  if (error) throw error;
  return { data: (data as Question[]) ?? [], total: count ?? 0 };
}
