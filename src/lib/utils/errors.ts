// Custom error classes for SoalBank

export class AppError extends Error {
  public readonly code: string;
  public readonly statusCode: number;

  constructor(message: string, code: string, statusCode = 500) {
    super(message);
    this.name = "AppError";
    this.code = code;
    this.statusCode = statusCode;
  }
}

export class ValidationError extends AppError {
  public readonly details: unknown[];

  constructor(message: string, details: unknown[] = []) {
    super(message, "VALIDATION_ERROR", 400);
    this.name = "ValidationError";
    this.details = details;
  }
}

export class NotFoundError extends AppError {
  constructor(message = "Resource tidak ditemukan") {
    super(message, "NOT_FOUND", 404);
    this.name = "NotFoundError";
  }
}

export class ConflictError extends AppError {
  constructor(message = "Data konflik") {
    super(message, "CONFLICT", 409);
    this.name = "ConflictError";
  }
}

export class SyncError extends AppError {
  public readonly entityId: string;
  public readonly entityType: string;

  constructor(message: string, entityId: string, entityType: string) {
    super(message, "SYNC_ERROR", 500);
    this.name = "SyncError";
    this.entityId = entityId;
    this.entityType = entityType;
  }
}

export class AIGenerationError extends AppError {
  public readonly retryCount: number;
  public readonly rawOutput?: string;

  constructor(message: string, retryCount: number, rawOutput?: string) {
    super(message, "AI_GENERATION_ERROR", 500);
    this.name = "AIGenerationError";
    this.retryCount = retryCount;
    this.rawOutput = rawOutput;
  }
}

export class RateLimitError extends AppError {
  constructor(message = "Terlalu banyak permintaan. Coba lagi nanti.") {
    super(message, "RATE_LIMIT", 429);
    this.name = "RateLimitError";
  }
}

/**
 * Format an error into a standard API response object
 */
export function formatError(error: unknown): {
  code: string;
  message: string;
  details?: unknown[];
} {
  if (error instanceof AppError) {
    return {
      code: error.code,
      message: error.message,
      details: error instanceof ValidationError ? error.details : undefined,
    };
  }

  if (error instanceof Error) {
    return {
      code: "INTERNAL_ERROR",
      message:
        process.env.NODE_ENV === "production"
          ? "Terjadi kesalahan internal."
          : error.message,
    };
  }

  return {
    code: "UNKNOWN_ERROR",
    message: "Terjadi kesalahan yang tidak diketahui.",
  };
}
