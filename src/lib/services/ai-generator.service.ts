/**
 * AI Generator Service — Gemini API integration
 * All Gemini API calls go through this service, never directly from components
 */
import { GoogleGenerativeAI } from "@google/generative-ai";
import { aiOutputSchema, type AIOutputType } from "@/lib/schemas/ai-output.schema";
import { AIGenerationError } from "@/lib/utils/errors";
import { MAX_AI_RETRY, AI_RETRY_DELAY_MS } from "@/lib/constants";
import {
  AI_SYSTEM_PROMPT,
  buildUserPrompt,
  buildCorrectionPrompt,
} from "./prompts/ai-generator.prompt";
import { sleep } from "@/lib/utils/helpers";

export type AIInputType = "teks" | "html" | "gambar";

interface GenerateOptions {
  inputType: AIInputType;
  content: string;
  /** API key — from env or client-provided */
  apiKey: string;
  onRetry?: (attempt: number, error: string) => void;
}

/**
 * Generate structured JSON soal from arbitrary input via Gemini API
 * Retries up to MAX_AI_RETRY times with correction prompt if output is invalid
 */
export async function generateWithAI(options: GenerateOptions): Promise<AIOutputType> {
  const { inputType, content, apiKey, onRetry } = options;

  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({
    model: "gemini-2.0-flash",
    systemInstruction: AI_SYSTEM_PROMPT,
  });

  let lastRawOutput = "";
  let lastError = "";

  for (let attempt = 1; attempt <= MAX_AI_RETRY + 1; attempt++) {
    const isImage = inputType === "gambar";
    const prompt =
      attempt === 1
        ? buildUserPrompt(inputType, isImage ? "gambar terlampir" : content)
        : buildCorrectionPrompt(isImage ? "gambar terlampir" : content, inputType, lastError, lastRawOutput);

    try {
      let result;
      if (isImage) {
        const match = content.match(/^data:([^;]+);base64,(.+)$/);
        const mimeType = match ? match[1] : "image/jpeg";
        const base64Data = match ? match[2] : content;

        result = await model.generateContent([
          prompt,
          {
            inlineData: {
              data: base64Data,
              mimeType,
            },
          },
        ]);
      } else {
        result = await model.generateContent(prompt);
      }
      const text = result.response.text().trim();
      lastRawOutput = text;

      // Strip markdown code blocks if present
      const cleaned = text.replace(/^```(?:json)?\n?/, "").replace(/\n?```$/, "").trim();

      let parsed: unknown;
      try {
        parsed = JSON.parse(cleaned);
      } catch {
        lastError = "Output bukan JSON valid";
        if (attempt <= MAX_AI_RETRY) {
          onRetry?.(attempt, lastError);
          await sleep(AI_RETRY_DELAY_MS);
          continue;
        }
        throw new AIGenerationError(
          "Output AI tidak dapat di-parse sebagai JSON setelah beberapa percobaan.",
          attempt,
          lastRawOutput
        );
      }

      // Validate against schema
      const validation = aiOutputSchema.safeParse(parsed);
      if (validation.success) {
        return validation.data;
      }

      lastError = validation.error.issues
        .map((i) => `${i.path.join(".")}: ${i.message}`)
        .join("; ");

      if (attempt <= MAX_AI_RETRY) {
        onRetry?.(attempt, lastError);
        await sleep(AI_RETRY_DELAY_MS);
        continue;
      }

      throw new AIGenerationError(
        `Output AI tidak sesuai skema setelah ${MAX_AI_RETRY} percobaan: ${lastError}`,
        attempt,
        lastRawOutput
      );
    } catch (err) {
      if (err instanceof AIGenerationError) throw err;

      lastError = err instanceof Error ? err.message : "Unknown error";
      if (attempt <= MAX_AI_RETRY) {
        onRetry?.(attempt, lastError);
        await sleep(AI_RETRY_DELAY_MS);
        continue;
      }
      throw new AIGenerationError(
        `Gagal generate soal dari AI: ${lastError}`,
        attempt,
        lastRawOutput
      );
    }
  }

  // Should never reach here
  throw new AIGenerationError("Generate gagal.", MAX_AI_RETRY, lastRawOutput);
}
