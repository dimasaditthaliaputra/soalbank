import { NextRequest, NextResponse } from "next/server";
import { questionRepository } from "@/lib/repositories/question.repository";
import { formatError } from "@/lib/utils/errors";
import { apiSuccess, apiError } from "@/lib/utils/helpers";
import type { Difficulty, SearchFilters } from "@/types";
import { DEFAULT_PAGE_SIZE } from "@/lib/constants";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const q = searchParams.get("q") ?? "";
    const mata_kuliah_id = searchParams.get("mata_kuliah_id") ?? undefined;
    const difficulty = searchParams.get("difficulty") as Difficulty | null;
    const tagsParam = searchParams.get("tags");
    const tags = tagsParam ? tagsParam.split(",").filter(Boolean) : undefined;
    const sort = (searchParams.get("sort") ?? "newest") as SearchFilters["sort"];
    const page = Math.max(1, parseInt(searchParams.get("page") ?? "1", 10));
    const limit = Math.min(parseInt(searchParams.get("limit") ?? String(DEFAULT_PAGE_SIZE), 10), 100);

    const filters: SearchFilters = {
      query: q,
      mata_kuliah_id,
      difficulty: difficulty ?? undefined,
      tags,
      sort,
      page,
      limit,
    };

    const result = await questionRepository.search(filters);

    return NextResponse.json(
      apiSuccess({ ...result, page, limit, has_more: result.total > page * limit }),
      { status: 200 }
    );
  } catch (err) {
    const error = formatError(err);
    return NextResponse.json(apiError(error.code, error.message), { status: 500 });
  }
}
