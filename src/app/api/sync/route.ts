import { NextRequest, NextResponse } from "next/server";
import { mataKuliahRepository } from "@/lib/repositories/mata-kuliah.repository";
import { questionRepository } from "@/lib/repositories/question.repository";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { formatError, ValidationError } from "@/lib/utils/errors";
import { apiSuccess, apiError } from "@/lib/utils/helpers";
import { z } from "zod";
import type { Difficulty, EntityType } from "@/types";

const syncItemSchema = z.object({
  id: z.string(),
  operation: z.enum(["create", "update"]),
  entity_type: z.enum(["mata_kuliah", "question"]),
  payload: z.record(z.string(), z.unknown()),
  created_at: z.string(),
  retry_count: z.number(),
  status: z.string(),
  error_message: z.string().nullable(),
});

const syncRequestSchema = z.object({
  items: z.array(syncItemSchema).min(1).max(100),
});

export async function POST(request: NextRequest) {
  try {
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      throw new ValidationError("Request body bukan JSON valid.");
    }

    const validation = syncRequestSchema.safeParse(body);
    if (!validation.success) {
      throw new ValidationError("Validasi gagal", validation.error.issues);
    }

    const { items } = validation.data;
    const results: Array<{ id: string; success: boolean; error?: string }> = [];
    const supabase = await createSupabaseServerClient();

    for (const item of items) {
      try {
        const payload = item.payload as Record<string, unknown>;

        if (item.entity_type === "mata_kuliah") {
          const isUuid = (val: unknown): boolean =>
            typeof val === "string" &&
            /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(val);

          await mataKuliahRepository.upsert({
            id: payload.id as string,
            nama: payload.nama as string,
            slug: payload.slug as string,
            deskripsi: (payload.deskripsi as string) ?? null,
            created_by: isUuid(payload.created_by) ? (payload.created_by as string) : null,
          });

          // Log to sync_logs
          await supabase.from("sync_logs").insert({
            entity_type: "mata_kuliah" as EntityType,
            entity_id: payload.id as string,
            operation: item.operation,
            status: "success",
            error_message: null,
          });
        } else {
          await questionRepository.upsert({
            id: payload.id as string,
            mata_kuliah_id: payload.mata_kuliah_id as string,
            question: payload.question as string,
            options: (payload.options as any) ?? [],
            answer: payload.answer as string,
            explanation: (payload.explanation as string) ?? null,
            tags: (payload.tags as string[]) ?? [],
            difficulty: (payload.difficulty as Difficulty) ?? null,
            created_by: (payload.created_by as string) ?? "anonymous",
            sync_status: "synced",
          });

          await supabase.from("sync_logs").insert({
            entity_type: "question" as EntityType,
            entity_id: payload.id as string,
            operation: item.operation,
            status: "success",
            error_message: null,
          });
        }

        results.push({ id: item.id, success: true });
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Unknown error";

        // Log failure
        await supabase.from("sync_logs").insert({
          entity_type: item.entity_type as EntityType,
          entity_id: (item.payload as { id?: string }).id ?? item.id,
          operation: item.operation,
          status: "failed",
          error_message: msg,
        });

        results.push({ id: item.id, success: false, error: msg });
      }
    }

    const allSuccess = results.every((r) => r.success);
    const partialSuccess = results.some((r) => r.success);

    return NextResponse.json(
      apiSuccess({
        results,
        summary: {
          total: items.length,
          succeeded: results.filter((r) => r.success).length,
          failed: results.filter((r) => !r.success).length,
        },
      }),
      { status: allSuccess ? 200 : partialSuccess ? 207 : 500 }
    );
  } catch (err) {
    const error = formatError(err);
    const status = err instanceof ValidationError ? 400 : 500;
    return NextResponse.json(apiError(error.code, error.message, error.details), { status });
  }
}
