import { NextRequest, NextResponse } from "next/server";
import { generateWithAI } from "@/lib/services/ai-generator.service";
import { formatError, ValidationError, RateLimitError } from "@/lib/utils/errors";
import { apiSuccess, apiError } from "@/lib/utils/helpers";
import { z } from "zod";

const requestSchema = z.object({
  inputType: z.enum(["teks", "html", "gambar"]),
  content: z.string().min(10, "Konten minimal 10 karakter").max(10 * 1024 * 1024),
  apiKey: z.string().min(1, "API Key wajib diisi").optional(),
});

// Simple in-memory rate limiting (per IP, production: use Upstash Redis)
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();
const RATE_LIMIT = 10;
const RATE_WINDOW_MS = 60 * 1000;

function checkRateLimit(ip: string): void {
  const now = Date.now();
  const entry = rateLimitMap.get(ip);

  if (!entry || entry.resetAt < now) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return;
  }

  if (entry.count >= RATE_LIMIT) {
    throw new RateLimitError();
  }

  entry.count++;
}

export async function POST(request: NextRequest) {
  try {
    // Rate limit by IP
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
      "unknown";
    checkRateLimit(ip);

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      throw new ValidationError("Request body bukan JSON valid.");
    }

    const validation = requestSchema.safeParse(body);
    if (!validation.success) {
      throw new ValidationError("Validasi gagal", validation.error.issues);
    }

    const { inputType, content, apiKey } = validation.data;

    // Use server env key first, fallback to client-provided key
    const effectiveKey = process.env.GEMINI_API_KEY ?? apiKey;
    if (!effectiveKey) {
      throw new ValidationError("API Key Gemini diperlukan. Set di environment atau kirim di request.");
    }

    const result = await generateWithAI({
      inputType,
      content,
      apiKey: effectiveKey,
    });

    return NextResponse.json(apiSuccess(result), { status: 200 });
  } catch (err) {
    const error = formatError(err);
    const status = err instanceof ValidationError
      ? 400
      : err instanceof RateLimitError
      ? 429
      : 500;
    return NextResponse.json(apiError(error.code, error.message, error.details), { status });
  }
}
