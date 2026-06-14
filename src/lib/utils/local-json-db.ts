import fs from "fs";
import path from "path";
import { slugify } from "./helpers";
import type { MataKuliah, Question, SearchFilters } from "@/types";

let cache: {
  mataKuliah: MataKuliah[];
  questions: Question[];
} | null = null;

function loadLocalData() {
  if (cache) return cache;

  const mataKuliahList: MataKuliah[] = [];
  const questionsList: Question[] = [];

  const filenames = ["pancasila.json", "keselamatan_kerja.json"];
  const rootDir = process.cwd(); // Root of the project workspace

  for (const filename of filenames) {
    const filePath = path.join(rootDir, filename);
    if (!fs.existsSync(filePath)) {
      console.warn(`Local JSON file not found at: ${filePath}`);
      continue;
    }

    try {
      const content = fs.readFileSync(filePath, "utf8");
      const parsed = JSON.parse(content);
      
      if (parsed && Array.isArray(parsed.mata_kuliah)) {
        for (const mkData of parsed.mata_kuliah) {
          const slug = slugify(mkData.nama);
          // Deterministic/fixed IDs based on slug
          const mkId = `${slug}-id`;
          const now = new Date().toISOString();

          const mk: MataKuliah = {
            id: mkId,
            nama: mkData.nama,
            slug: slug,
            deskripsi: mkData.deskripsi || null,
            created_by: null,
            created_at: now,
            updated_at: now,
            question_count: Array.isArray(mkData.questions) ? mkData.questions.length : 0,
          };
          mataKuliahList.push(mk);

          if (Array.isArray(mkData.questions)) {
            mkData.questions.forEach((qData: any, idx: number) => {
              const qId = `${slug}-q-${idx + 1}`;
              const q: Question = {
                id: qId,
                mata_kuliah_id: mkId,
                question: qData.question,
                options: qData.options || [],
                answer: qData.answer,
                explanation: qData.explanation || null,
                tags: qData.tags || [],
                difficulty: qData.difficulty || "medium",
                created_by: "local",
                sync_status: "synced",
                created_at: now,
                updated_at: now,
                mata_kuliah: {
                  id: mkId,
                  nama: mk.nama,
                  slug: mk.slug,
                }
              };
              questionsList.push(q);
            });
          }
        }
      }
    } catch (err) {
      console.error(`Error loading local JSON file ${filename}:`, err);
    }
  }

  cache = {
    mataKuliah: mataKuliahList,
    questions: questionsList,
  };

  return cache;
}

export function getLocalMataKuliahList(page: number, limit: number): { data: MataKuliah[]; total: number } {
  const { mataKuliah } = loadLocalData();
  const start = (page - 1) * limit;
  const end = start + limit;
  return {
    data: mataKuliah.slice(start, end),
    total: mataKuliah.length,
  };
}

export function getLocalMataKuliahBySlug(slug: string): MataKuliah | null {
  const { mataKuliah } = loadLocalData();
  const found = mataKuliah.find((mk) => mk.slug === slug);
  return found || null;
}

export function getLocalQuestionsByMataKuliah(
  mataKuliahId: string,
  page: number,
  limit: number
): { data: Question[]; total: number } {
  const { questions } = loadLocalData();
  const filtered = questions.filter((q) => q.mata_kuliah_id === mataKuliahId);
  const start = (page - 1) * limit;
  const end = start + limit;
  return {
    data: filtered.slice(start, end),
    total: filtered.length,
  };
}

export function getLocalQuestionById(id: string): Question | null {
  const { questions } = loadLocalData();
  return questions.find((q) => q.id === id) || null;
}

export function getLocalQuestions(filters: SearchFilters): { data: Question[]; total: number } {
  const { questions } = loadLocalData();
  let result = [...questions];

  const { query, mata_kuliah_id, tags, difficulty, sort = "newest", page = 1, limit = 20 } = filters;

  if (mata_kuliah_id) {
    result = result.filter((q) => q.mata_kuliah_id === mata_kuliah_id);
  }

  if (difficulty) {
    result = result.filter((q) => q.difficulty === difficulty);
  }

  if (tags && tags.length > 0) {
    result = result.filter((q) => tags.some((t) => q.tags.includes(t)));
  }

  if (query && query.trim()) {
    const lowerQuery = query.toLowerCase();
    result = result.filter(
      (q) =>
        q.question.toLowerCase().includes(lowerQuery) ||
        q.answer.toLowerCase().includes(lowerQuery) ||
        (q.explanation && q.explanation.toLowerCase().includes(lowerQuery)) ||
        q.tags.some((tag) => tag.toLowerCase().includes(lowerQuery))
    );
  }

  // Sorting
  if (sort === "newest") {
    result.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  } else if (sort === "oldest") {
    result.sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
  } else if (sort === "alphabetical") {
    result.sort((a, b) => a.question.localeCompare(b.question));
  }

  const start = (page - 1) * limit;
  const end = start + limit;

  return {
    data: result.slice(start, end),
    total: result.length,
  };
}
