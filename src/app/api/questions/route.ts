import { NextRequest, NextResponse } from "next/server";
import { questionRepository } from "@/lib/repositories/question.repository";
import { createQuestionSchema } from "@/lib/schemas/question.schema";
import { formatError, ValidationError } from "@/lib/utils/errors";
import { apiSuccess, apiError, generateId } from "@/lib/utils/helpers";
import { DEFAULT_PAGE_SIZE } from "@/lib/constants";
import type { Difficulty } from "@/types";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const mataKuliahId = searchParams.get("mata_kuliah_id");
    const page = Math.max(1, parseInt(searchParams.get("page") ?? "1", 10));
    const limit = Math.min(parseInt(searchParams.get("limit") ?? String(DEFAULT_PAGE_SIZE), 10), 100);

    if (!mataKuliahId) {
      return NextResponse.json(
        apiError("VALIDATION_ERROR", "Parameter mata_kuliah_id wajib diisi."),
        { status: 400 }
      );
    }

    const result = await questionRepository.getByMataKuliah(mataKuliahId, page, limit);
    return NextResponse.json(
      apiSuccess({ ...result, page, limit, has_more: result.total > page * limit }),
      { status: 200 }
    );
  } catch (err) {
    const error = formatError(err);
    return NextResponse.json(apiError(error.code, error.message), { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      throw new ValidationError("Request body bukan JSON valid.");
    }

    const validation = createQuestionSchema.safeParse(body);
    if (!validation.success) {
      throw new ValidationError("Validasi gagal", validation.error.issues);
    }

    const data = validation.data;
    const result = await questionRepository.create({
      mata_kuliah_id: data.mata_kuliah_id,
      question: data.question,
      options: data.options ?? [],
      answer: data.answer,
      explanation: data.explanation ?? null,
      tags: data.tags ?? [],
      difficulty: (data.difficulty as Difficulty) ?? null,
      created_by: data.created_by ?? "anonymous",
      sync_status: "synced",
    });

    return NextResponse.json(apiSuccess(result), { status: 201 });
  } catch (err) {
    const error = formatError(err);
    const status = err instanceof ValidationError ? 400 : 500;
    return NextResponse.json(apiError(error.code, error.message, error.details), { status });
  }
}
