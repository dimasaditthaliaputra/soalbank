/**
 * Search Service — Full text search (server) + local fallback (offline)
 */
import type { SearchFilters, Question } from "@/types";
import { localSearchQuestions } from "@/lib/storage/local-db";

/**
 * Perform server-side FTS search via API
 */
export async function serverSearch(filters: SearchFilters): Promise<{ data: Question[]; total: number }> {
  const params = new URLSearchParams();
  if (filters.query) params.set("q", filters.query);
  if (filters.mata_kuliah_id) params.set("mata_kuliah_id", filters.mata_kuliah_id);
  if (filters.difficulty) params.set("difficulty", filters.difficulty);
  if (filters.tags?.length) params.set("tags", filters.tags.join(","));
  if (filters.sort) params.set("sort", filters.sort);
  if (filters.page) params.set("page", String(filters.page));
  if (filters.limit) params.set("limit", String(filters.limit));

  const res = await fetch(`/api/search?${params.toString()}`);
  if (!res.ok) throw new Error("Search gagal");
  const json = await res.json() as { success: boolean; data: { data: Question[]; total: number } };
  return json.data;
}

/**
 * Perform local offline search using IndexedDB
 */
export async function localSearch(query: string): Promise<{ data: Question[]; total: number }> {
  const results = await localSearchQuestions(query);
  return { data: results, total: results.length };
}

/**
 * Smart search: use server if online, fallback to local if offline
 */
export async function smartSearch(
  filters: SearchFilters,
  isOnline: boolean
): Promise<{ data: Question[]; total: number; isOffline: boolean }> {
  if (!isOnline || !filters.query?.trim()) {
    const local = await localSearch(filters.query ?? "");
    return { ...local, isOffline: true };
  }

  try {
    const server = await serverSearch(filters);
    return { ...server, isOffline: false };
  } catch {
    // Fallback to local on network error
    const local = await localSearch(filters.query ?? "");
    return { ...local, isOffline: true };
  }
}
