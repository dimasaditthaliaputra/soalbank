import { NextRequest, NextResponse } from "next/server";
import { mataKuliahRepository } from "@/lib/repositories/mata-kuliah.repository";
import { formatError, NotFoundError } from "@/lib/utils/errors";
import { apiSuccess, apiError } from "@/lib/utils/helpers";

interface Params {
  params: Promise<{ slug: string }>;
}

export async function GET(_request: NextRequest, { params }: Params) {
  try {
    const { slug } = await params;
    const mataKuliah = await mataKuliahRepository.getBySlug(slug);

    if (!mataKuliah) {
      throw new NotFoundError(`Mata kuliah '${slug}' tidak ditemukan.`);
    }

    return NextResponse.json(apiSuccess(mataKuliah), { status: 200 });
  } catch (err) {
    const error = formatError(err);
    const status = err instanceof NotFoundError ? 404 : 500;
    return NextResponse.json(apiError(error.code, error.message), { status });
  }
}
