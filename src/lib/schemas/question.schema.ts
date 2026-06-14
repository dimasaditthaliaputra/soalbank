/**
 * Zod schema for Question (soal)
 *
 * Example valid JSON:
 * {
 *   "mata_kuliah_id": "uuid-...",
 *   "question": "Apa itu algoritma?",
 *   "options": [
 *     { "key": "A", "text": "Langkah-langkah penyelesaian masalah" },
 *     { "key": "B", "text": "Bahasa pemrograman" },
 *     { "key": "C", "text": "Struktur data" },
 *     { "key": "D", "text": "Sistem operasi" }
 *   ],
 *   "answer": "A",
 *   "explanation": "Algoritma adalah serangkaian langkah terurut...",
 *   "tags": ["algoritma", "dasar"],
 *   "difficulty": "easy"
 * }
 */
import { z } from "zod";

export const questionOptionSchema = z.object({
  key: z.string().min(1).max(10),
  text: z.string().min(1, "Teks opsi tidak boleh kosong"),
});

export const questionSchema = z.object({
  id: z.string().uuid().optional(),
  mata_kuliah_id: z.string().uuid("Mata kuliah ID tidak valid"),
  question: z
    .string()
    .min(10, "Pertanyaan minimal 10 karakter")
    .max(5000, "Pertanyaan maksimal 5000 karakter"),
  options: z
    .array(questionOptionSchema)
    .refine(
      (opts) => opts.length === 0 || opts.length >= 2,
      "Pilihan ganda harus memiliki minimal 2 opsi"
    ),
  answer: z.string().min(1, "Kunci jawaban wajib diisi"),
  explanation: z.string().max(5000).optional().nullable(),
  tags: z.array(z.string().max(50)).max(20, "Maksimal 20 tag").default([]),
  difficulty: z.enum(["easy", "medium", "hard"]).nullable().optional(),
  created_by: z.string().optional().default("anonymous"),
});

export const createQuestionSchema = questionSchema;

export type QuestionFormValues = z.input<typeof questionSchema>;
export type QuestionOptionValue = z.infer<typeof questionOptionSchema>;
