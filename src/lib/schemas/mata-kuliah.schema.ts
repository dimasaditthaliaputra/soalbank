/**
 * Zod schema for Mata Kuliah
 *
 * Example valid JSON:
 * {
 *   "nama": "Algoritma dan Pemrograman",
 *   "deskripsi": "Mata kuliah dasar algoritma",
 *   "slug": "algoritma-dan-pemrograman"
 * }
 */
import { z } from "zod";

export const mataKuliahSchema = z.object({
  id: z.string().uuid().optional(),
  nama: z
    .string()
    .min(3, "Nama mata kuliah minimal 3 karakter")
    .max(100, "Nama mata kuliah maksimal 100 karakter"),
  slug: z
    .string()
    .regex(/^[a-z0-9-]+$/, "Slug hanya boleh huruf kecil, angka, dan tanda hubung")
    .optional(),
  deskripsi: z.string().max(500, "Deskripsi maksimal 500 karakter").optional(),
  created_by: z.string().optional().default("anonymous"),
});

export const createMataKuliahSchema = mataKuliahSchema;

export type MataKuliahFormValues = z.input<typeof mataKuliahSchema>;
