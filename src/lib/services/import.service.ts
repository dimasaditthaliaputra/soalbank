/**
 * Import Service — batch JSON import validation and processing
 */
import { importPayloadSchema, type ImportPayloadType } from "@/lib/schemas/ai-output.schema";
import type { ImportResult, ImportItemError } from "@/types";
import { ValidationError } from "@/lib/utils/errors";
import { MAX_JSON_FILE_SIZE_BYTES, ALLOWED_JSON_MIME } from "@/lib/constants";

export interface ImportValidationResult {
  valid: boolean;
  payload: ImportPayloadType | null;
  errors: ImportItemError[];
  summary: ImportResult;
}

/**
 * Validate a JSON string against the import schema
 * Returns per-item errors without aborting the whole batch
 */
export function validateImportPayload(jsonString: string): ImportValidationResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonString);
  } catch {
    return {
      valid: false,
      payload: null,
      errors: [{ path: "root", message: "File bukan JSON valid" }],
      summary: {
        total_mata_kuliah: 0,
        total_questions: 0,
        valid_mata_kuliah: 0,
        valid_questions: 0,
        errors: [],
      },
    };
  }

  const result = importPayloadSchema.safeParse(parsed);

  if (result.success) {
    const payload = result.data;
    const totalQuestions = payload.mata_kuliah.reduce(
      (sum, mk) => sum + mk.questions.length,
      0
    );
    return {
      valid: true,
      payload,
      errors: [],
      summary: {
        total_mata_kuliah: payload.mata_kuliah.length,
        total_questions: totalQuestions,
        valid_mata_kuliah: payload.mata_kuliah.length,
        valid_questions: totalQuestions,
        errors: [],
      },
    };
  }

  // Parse errors into per-item format
  const errors: ImportItemError[] = result.error.issues.map((issue) => ({
    path: issue.path.join("."),
    message: issue.message,
  }));

  return {
    valid: false,
    payload: null,
    errors,
    summary: {
      total_mata_kuliah: 0,
      total_questions: 0,
      valid_mata_kuliah: 0,
      valid_questions: 0,
      errors,
    },
  };
}

/**
 * Validate file before processing (size, MIME type)
 */
export function validateImportFile(file: File): void {
  if (file.size > MAX_JSON_FILE_SIZE_BYTES) {
    throw new ValidationError(
      `File terlalu besar. Maksimal ${MAX_JSON_FILE_SIZE_BYTES / (1024 * 1024)}MB.`
    );
  }

  const isValidMime = ALLOWED_JSON_MIME.some(
    (mime) => file.type === mime || file.name.endsWith(".json")
  );

  if (!isValidMime) {
    throw new ValidationError("File harus berformat JSON (.json).");
  }
}

/**
 * Read file content as text
 */
export async function readFileAsText(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => resolve(e.target?.result as string);
    reader.onerror = () => reject(new Error("Gagal membaca file"));
    reader.readAsText(file, "utf-8");
  });
}
