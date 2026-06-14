// Shared TypeScript types for SoalBank

export type Difficulty = "easy" | "medium" | "hard";

export type SyncStatus = "synced" | "pending" | "conflict" | "error";

export type OperationType = "create" | "update";

export type EntityType = "mata_kuliah" | "question";

// ============================================================
// Domain Types
// ============================================================

export interface MataKuliah {
  id: string; // UUID v4
  slug: string;
  nama: string;
  deskripsi: string | null;
  created_by: string | null;
  created_at: string; // ISO timestamp
  updated_at: string;
  /** Computed from join — not stored directly */
  question_count?: number;
}

export interface QuestionOption {
  key: string; // e.g. "A", "B", "C", "D"
  text: string;
}

export interface Question {
  id: string; // UUID v4
  mata_kuliah_id: string;
  question: string;
  options: QuestionOption[];
  answer: string;
  explanation: string | null;
  tags: string[];
  difficulty: Difficulty | null;
  created_by: string;
  sync_status: "synced" | "pending" | "conflict";
  created_at: string;
  updated_at: string;
  /** Joined from mata_kuliah */
  mata_kuliah?: Pick<MataKuliah, "id" | "slug" | "nama">;
}

export interface SyncLog {
  id: string;
  entity_type: EntityType;
  entity_id: string;
  operation: OperationType;
  status: "success" | "failed" | "conflict";
  error_message: string | null;
  created_at: string;
}

// ============================================================
// Sync Queue
// ============================================================

export interface SyncQueueItem {
  id: string; // Local UUID
  operation: OperationType;
  entity_type: EntityType;
  payload: MataKuliah | Question;
  created_at: string;
  retry_count: number;
  status: SyncStatus;
  error_message: string | null;
}

// ============================================================
// API Response Types
// ============================================================

export interface ApiResponse<T> {
  success: boolean;
  data: T | null;
  error: ApiError | null;
}

export interface ApiError {
  code: string;
  message: string;
  details?: unknown[];
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  has_more: boolean;
}

// ============================================================
// Form Payload Types
// ============================================================

export interface CreateMataKuliahPayload {
  nama: string;
  deskripsi?: string;
  slug?: string; // auto-generated if not provided
}

export interface CreateQuestionPayload {
  mata_kuliah_id: string;
  question: string;
  options: QuestionOption[];
  answer: string;
  explanation?: string;
  tags?: string[];
  difficulty?: Difficulty;
}

// ============================================================
// Import/AI Types
// ============================================================

export interface ImportMataKuliahItem {
  nama: string;
  deskripsi?: string | null;
  questions: ImportQuestionItem[];
}

export interface ImportQuestionItem {
  question: string;
  options: QuestionOption[];
  answer: string;
  explanation?: string | null;
  tags?: string[];
  difficulty?: Difficulty | null;
}

export interface ImportPayload {
  mata_kuliah: ImportMataKuliahItem[];
}

export interface ImportResult {
  total_mata_kuliah: number;
  total_questions: number;
  valid_mata_kuliah: number;
  valid_questions: number;
  errors: ImportItemError[];
}

export interface ImportItemError {
  path: string;
  message: string;
}

// ============================================================
// Search Types
// ============================================================

export interface SearchFilters {
  query: string;
  mata_kuliah_id?: string;
  tags?: string[];
  difficulty?: Difficulty;
  sort?: "newest" | "oldest" | "alphabetical";
  page?: number;
  limit?: number;
}

export interface SearchResult {
  questions: Question[];
  total: number;
}

// ============================================================
// Conflict Resolution
// ============================================================

export interface ConflictData {
  local: Question | MataKuliah;
  server: Question | MataKuliah;
  entity_type: EntityType;
  entity_id: string;
}

// Re-export AI types from schema for convenience
export type { AIOutputType, AIMataKuliahType, AIQuestionType } from "@/lib/schemas/ai-output.schema";
