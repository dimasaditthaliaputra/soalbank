import { NextRequest, NextResponse } from "next/server";
import { mataKuliahRepository } from "@/lib/repositories/mata-kuliah.repository";
import { questionRepository } from "@/lib/repositories/question.repository";
import { importPayloadSchema } from "@/lib/schemas/ai-output.schema";
import { formatError, ValidationError } from "@/lib/utils/errors";
import { apiSuccess, apiError, generateId, slugify } from "@/lib/utils/helpers";
import { MAX_JSON_FILE_SIZE_BYTES } from "@/lib/constants";
import type { ImportResult, Difficulty } from "@/types";

export async function POST(request: NextRequest) {
  try {
    let body: unknown;
    try {
      const text = await request.text();
      if (text.length > MAX_JSON_FILE_SIZE_BYTES) {
        throw new ValidationError("Payload terlalu besar. Maksimal 5MB.");
      }
      body = JSON.parse(text);
    } catch (e) {
      if (e instanceof ValidationError) throw e;
      throw new ValidationError("Request body bukan JSON valid.");
    }

    const validation = importPayloadSchema.safeParse(body);
    if (!validation.success) {
      throw new ValidationError(
        "Struktur JSON tidak sesuai skema",
        validation.error.issues
      );
    }

    const { mata_kuliah: mataKuliahList } = validation.data;
    const now = new Date().toISOString();
    const result: ImportResult = {
      total_mata_kuliah: mataKuliahList.length,
      total_questions: mataKuliahList.reduce((sum, mk) => sum + mk.questions.length, 0),
      valid_mata_kuliah: 0,
      valid_questions: 0,
      errors: [],
    };

    // Process each mata kuliah
    for (const mkData of mataKuliahList) {
      try {
        const mataKuliah = await mataKuliahRepository.upsert({
          id: generateId(),
          nama: mkData.nama,
          slug: slugify(mkData.nama),
          deskripsi: mkData.deskripsi ?? null,
          created_by: null,
        });

        result.valid_mata_kuliah++;

        // Process questions
        for (const qData of mkData.questions) {
          try {
            await questionRepository.upsert({
              id: generateId(),
              mata_kuliah_id: mataKuliah.id,
              question: qData.question,
              options: qData.options ?? [],
              answer: qData.answer,
              explanation: qData.explanation ?? null,
              tags: qData.tags ?? [],
              difficulty: (qData.difficulty as Difficulty) ?? null,
              created_by: "import",
              sync_status: "synced",
            });
            result.valid_questions++;
          } catch (qErr) {
            result.errors.push({
              path: `${mkData.nama}.questions`,
              message: qErr instanceof Error ? qErr.message : "Gagal menyimpan soal",
            });
          }
        }
      } catch (mkErr) {
        result.errors.push({
          path: mkData.nama,
          message: mkErr instanceof Error ? mkErr.message : "Gagal menyimpan mata kuliah",
        });
      }
    }

    return NextResponse.json(apiSuccess(result), { status: 200 });
  } catch (err) {
    const error = formatError(err);
    const status = err instanceof ValidationError ? 400 : 500;
    return NextResponse.json(
      apiError(error.code, error.message, error.details),
      { status }
    );
  }
}
