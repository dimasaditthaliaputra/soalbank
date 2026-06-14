import { NextRequest, NextResponse } from "next/server";
import { mataKuliahRepository } from "@/lib/repositories/mata-kuliah.repository";
import { createMataKuliahSchema } from "@/lib/schemas/mata-kuliah.schema";
import { formatError, ValidationError } from "@/lib/utils/errors";
import { apiSuccess, apiError, slugify, generateId } from "@/lib/utils/helpers";
import { DEFAULT_PAGE_SIZE } from "@/lib/constants";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const page = Math.max(1, parseInt(searchParams.get("page") ?? "1", 10));
    const limit = Math.min(parseInt(searchParams.get("limit") ?? String(DEFAULT_PAGE_SIZE), 10), 100);

    const result = await mataKuliahRepository.getList(page, limit);

    return NextResponse.json(
      apiSuccess({
        ...result,
        page,
        limit,
        has_more: result.total > page * limit,
      }),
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

    const validation = createMataKuliahSchema.safeParse(body);
    if (!validation.success) {
      throw new ValidationError("Validasi gagal", validation.error.issues);
    }

    const data = validation.data;
    const slug = data.slug?.trim() || slugify(data.nama);

    const isUuid = (val: unknown): boolean =>
      typeof val === "string" &&
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(val);

    const result = await mataKuliahRepository.create({
      nama: data.nama,
      slug,
      deskripsi: data.deskripsi ?? null,
      created_by: isUuid(data.created_by) ? data.created_by : null,
    });

    return NextResponse.json(apiSuccess(result), { status: 201 });
  } catch (err) {
    const error = formatError(err);
    const status = err instanceof ValidationError ? 400 : 500;
    return NextResponse.json(
      apiError(error.code, error.message, error.details),
      { status }
    );
  }
}
