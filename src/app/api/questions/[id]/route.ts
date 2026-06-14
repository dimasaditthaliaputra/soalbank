import { NextRequest, NextResponse } from "next/server";
import { questionRepository } from "@/lib/repositories/question.repository";
import { formatError, NotFoundError } from "@/lib/utils/errors";
import { apiSuccess, apiError } from "@/lib/utils/helpers";

interface Params {
  params: Promise<{ id: string }>;
}

export async function GET(_request: NextRequest, { params }: Params) {
  try {
    const { id } = await params;
    const question = await questionRepository.getById(id);

    if (!question) {
      throw new NotFoundError(`Soal dengan ID '${id}' tidak ditemukan.`);
    }

    return NextResponse.json(apiSuccess(question), { status: 200 });
  } catch (err) {
    const error = formatError(err);
    const status = err instanceof NotFoundError ? 404 : 500;
    return NextResponse.json(apiError(error.code, error.message), { status });
  }
}
