// Global constants for SoalBank

// Pagination
export const DEFAULT_PAGE_SIZE = 20;
export const MAX_PAGE_SIZE = 100;

// Sync
export const MAX_RETRY_ATTEMPTS = 5;
export const SYNC_RETRY_DELAYS_MS = [1000, 5000, 30000, 120000, 300000]; // exponential backoff
export const SYNC_INTERVAL_MS = 30000; // 30s

// AI Generator
export const MAX_AI_RETRY = 3;
export const AI_RETRY_DELAY_MS = 2000;

// Upload limits
export const MAX_JSON_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5MB
export const MAX_IMAGE_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5MB
export const ALLOWED_JSON_MIME = ["application/json", "text/plain"];
export const ALLOWED_IMAGE_MIME = ["image/png", "image/jpeg", "image/webp", "image/gif"];

// IndexedDB
export const IDB_DATABASE_NAME = "soalbank";
export const IDB_VERSION = 1;
export const IDB_STORE_MATA_KULIAH = "mata_kuliah";
export const IDB_STORE_QUESTIONS = "questions";
export const IDB_STORE_SYNC_QUEUE = "sync_queue";

// Difficulty display labels
export const DIFFICULTY_LABELS: Record<string, string> = {
  easy: "Mudah",
  medium: "Menengah",
  hard: "Sulit",
};

export const DIFFICULTY_COLORS: Record<string, string> = {
  easy: "text-green-700 bg-green-50",
  medium: "text-yellow-700 bg-yellow-50",
  hard: "text-red-700 bg-red-50",
};

// Sync status display
export const SYNC_STATUS_LABELS: Record<string, string> = {
  synced: "Tersinkron",
  pending: "Menunggu",
  conflict: "Konflik",
  error: "Error",
};

export const SYNC_STATUS_COLORS: Record<string, string> = {
  synced: "text-green-700 bg-green-50",
  pending: "text-yellow-700 bg-yellow-50",
  conflict: "text-orange-700 bg-orange-50",
  error: "text-red-700 bg-red-50",
};

// Rate limiting (server side)
export const RATE_LIMIT_AI_PER_MINUTE = 10;
export const RATE_LIMIT_IMPORT_PER_MINUTE = 5;
export const RATE_LIMIT_QUESTION_POST_PER_MINUTE = 30;

// Routes
export const ROUTES = {
  home: "/home",
  landing: "/",
  about: "/about",
  mataKuliah: "/mata-kuliah",
  mataKuliahDetail: (slug: string) => `/mata-kuliah/${slug}`,
  soalDetail: (slug: string, id: string) => `/mata-kuliah/${slug}/soal/${id}`,
  kontribusiSoal: "/kontribusi/soal",
  kontribusiMataKuliah: "/kontribusi/mata-kuliah",
  import: "/import",
  aiGenerator: "/ai-generator",
  search: "/search",
} as const;
