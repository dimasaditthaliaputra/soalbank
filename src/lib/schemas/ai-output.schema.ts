/**
 * Zod schema for AI Generator output validation
 *
 * Example valid output from Gemini:
 * {
 *   "mata_kuliah": [
 *     {
 *       "nama": "Algoritma",
 *       "questions": [
 *         {
 *           "question": "Apa itu algoritma?",
 *           "options": [{ "key": "A", "text": "Langkah..." }],
 *           "answer": "A",
 *           "explanation": "...",
 *           "tags": ["algoritma"],
 *           "difficulty": "easy"
 *         }
 *       ]
 *     }
 *   ]
 * }
 */
import { z } from "zod";

const aiQuestionOptionSchema = z.object({
  key: z.string().min(1).max(10),
  text: z.string().min(1),
});

const aiQuestionSchema = z.object({
  question: z.string().min(10),
  options: z.array(aiQuestionOptionSchema).default([]),
  answer: z.string().min(1),
  explanation: z.string().optional().nullable(),
  tags: z.array(z.string()).default([]),
  difficulty: z.enum(["easy", "medium", "hard"]).nullable().optional(),
});

const aiMataKuliahSchema = z.object({
  nama: z.string().min(3),
  deskripsi: z.string().optional().nullable(),
  questions: z.array(aiQuestionSchema).min(1, "Minimal 1 soal per mata kuliah"),
});

export const aiOutputSchema = z.object({
  mata_kuliah: z.array(aiMataKuliahSchema).min(1, "Minimal 1 mata kuliah"),
});

export type AIOutputType = z.infer<typeof aiOutputSchema>;
export type AIMataKuliahType = z.infer<typeof aiMataKuliahSchema>;
export type AIQuestionType = z.infer<typeof aiQuestionSchema>;

// Import schema (same structure as AI output)
export const importPayloadSchema = aiOutputSchema;
export type ImportPayloadType = z.infer<typeof importPayloadSchema>;
