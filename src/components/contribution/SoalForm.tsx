"use client";

import { useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { useToast } from "@/components/ui/Toast";
import { questionSchema, type QuestionFormValues } from "@/lib/schemas/question.schema";
import { saveLocalAndEnqueue } from "@/lib/services/sync.service";
import { generateId, parseTags, slugify } from "@/lib/utils/helpers";
import { ROUTES } from "@/lib/constants";
import { useState } from "react";
import type { MataKuliah, Question } from "@/types";

interface SoalFormProps {
  mataKuliahList: Pick<MataKuliah, "id" | "nama" | "slug">[];
  defaultMataKuliahId?: string;
}

const difficultyOptions = [
  { value: "", label: "— Pilih Kesulitan —" },
  { value: "easy", label: "Mudah" },
  { value: "medium", label: "Menengah" },
  { value: "hard", label: "Sulit" },
];

export function SoalForm({ mataKuliahList, defaultMataKuliahId = "" }: SoalFormProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [tagsInput, setTagsInput] = useState("");

  const {
    register,
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<QuestionFormValues>({
    resolver: zodResolver(questionSchema),
    defaultValues: {
      mata_kuliah_id: defaultMataKuliahId,
      question: "",
      options: [],
      answer: "",
      explanation: "",
      tags: [],
      difficulty: null,
      created_by: "anonymous",
    },
  });

  const { fields: optionFields, append, remove } = useFieldArray({
    control,
    name: "options",
  });

  const mataKuliahOptions = [
    { value: "", label: "— Pilih Mata Kuliah —" },
    ...mataKuliahList.map((mk) => ({ value: mk.id, label: mk.nama })),
  ];

  const tags = watch("tags") ?? [];

  const addTag = () => {
    const newTags = parseTags(tagsInput).filter((t) => !tags.includes(t));
    if (newTags.length > 0) {
      setValue("tags", [...tags, ...newTags]);
      setTagsInput("");
    }
  };

  const removeTag = (tag: string) => {
    setValue("tags", tags.filter((t) => t !== tag));
  };

  const onSubmit = async (data: QuestionFormValues) => {
    try {
      const selectedMK = mataKuliahList.find((mk) => mk.id === data.mata_kuliah_id);
      const now = new Date().toISOString();
      
      if (!data.mata_kuliah_id) {
        throw new Error("Mata kuliah wajib dipilih");
      }

      const question: Question = {
        id: generateId(),
        mata_kuliah_id: data.mata_kuliah_id,
        question: data.question,
        options: (data.options ?? []) as any,
        answer: data.answer,
        explanation: data.explanation ?? null,
        tags: data.tags ?? [],
        difficulty: (data.difficulty as any) ?? null,
        created_by: data.created_by ?? "anonymous",
        sync_status: "pending",
        created_at: now,
        updated_at: now,
        mata_kuliah: selectedMK
          ? { id: selectedMK.id, slug: selectedMK.slug, nama: selectedMK.nama }
          : undefined,
      };

      await saveLocalAndEnqueue("question", "create", question);

      toast({
        variant: "success",
        title: "Soal berhasil disimpan!",
        description: "Soal sudah tersimpan lokal dan akan disinkronkan.",
        action: {
          label: "Lihat Soal",
          onClick: () => {
            if (selectedMK) {
              router.push(ROUTES.soalDetail(selectedMK.slug, question.id));
            }
          },
        },
      });

      router.push(
        selectedMK ? ROUTES.mataKuliahDetail(selectedMK.slug) : ROUTES.mataKuliah
      );
    } catch (err) {
      toast({
        variant: "error",
        title: "Gagal menyimpan soal",
        description: err instanceof Error ? err.message : "Terjadi kesalahan.",
      });
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
      {/* Informasi Soal */}
      <Card>
        <h2 className="text-base font-semibold text-slate-900 mb-4">Informasi Soal</h2>
        <div className="space-y-4">
          <Select
            id="mata_kuliah_id"
            label="Mata Kuliah"
            required
            options={mataKuliahOptions}
            error={errors.mata_kuliah_id?.message}
            {...register("mata_kuliah_id")}
          />

          <Textarea
            id="question"
            label="Pertanyaan"
            required
            placeholder="Tulis pertanyaan di sini..."
            rows={4}
            error={errors.question?.message}
            {...register("question")}
          />

          {/* Options */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-[13px] font-medium text-slate-600">
                Pilihan Jawaban
                <span className="text-slate-400 ml-1 font-normal">(opsional untuk esai)</span>
              </label>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => append({ key: String.fromCharCode(65 + optionFields.length), text: "" })}
                disabled={optionFields.length >= 6}
              >
                <Plus size={14} aria-hidden="true" />
                Tambah Opsi
              </Button>
            </div>
            <div className="space-y-2">
              {optionFields.map((field, index) => (
                <div key={field.id} className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-blue-50 text-blue-600 text-[12px] font-bold flex items-center justify-center shrink-0">
                    {field.key}
                  </span>
                  <input
                    {...register(`options.${index}.text`)}
                    placeholder={`Teks pilihan ${field.key}`}
                    className="flex-1 border border-slate-200 rounded-[10px] px-3 py-2 text-sm outline-none focus:border-blue-500 focus:shadow-[0_0_0_3px_rgba(59,130,246,0.35)] transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => remove(index)}
                    className="text-slate-400 hover:text-red-500 transition-colors p-1"
                    aria-label={`Hapus opsi ${field.key}`}
                  >
                    <Trash2 size={16} aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <Input
            id="answer"
            label="Kunci Jawaban"
            required
            placeholder="Contoh: A, atau teks jawaban lengkap"
            error={errors.answer?.message}
            {...register("answer")}
          />
        </div>
      </Card>

      {/* Detail Tambahan */}
      <Card>
        <h2 className="text-base font-semibold text-slate-900 mb-4">Detail Tambahan</h2>
        <div className="space-y-4">
          <Textarea
            id="explanation"
            label="Penjelasan / Pembahasan"
            placeholder="Jelaskan mengapa jawaban tersebut benar..."
            rows={3}
            {...register("explanation")}
          />

          {/* Tags */}
          <div className="space-y-1.5">
            <label className="block text-[13px] font-medium text-slate-600">Tags</label>
            <div className="flex gap-2">
              <input
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") { e.preventDefault(); addTag(); }
                  if (e.key === ",") { e.preventDefault(); addTag(); }
                }}
                placeholder="Ketik tag, pisahkan dengan koma atau Enter"
                className="flex-1 border border-slate-200 rounded-[10px] px-3 py-2 text-sm outline-none focus:border-blue-500 focus:shadow-[0_0_0_3px_rgba(59,130,246,0.35)] transition-all"
              />
              <Button type="button" variant="secondary" size="sm" onClick={addTag}>
                Tambah
              </Button>
            </div>
            {tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-2">
                {tags.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => removeTag(tag)}
                    className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 text-[12px] font-medium hover:bg-red-50 hover:text-red-600 transition-colors"
                    aria-label={`Hapus tag ${tag}`}
                  >
                    #{tag} ×
                  </button>
                ))}
              </div>
            )}
          </div>

          <Select
            id="difficulty"
            label="Tingkat Kesulitan"
            options={difficultyOptions}
            {...register("difficulty")}
          />
        </div>
      </Card>

      {/* Submit */}
      <div className="flex flex-col sm:flex-row gap-3 justify-end">
        <Button
          type="button"
          variant="secondary"
          onClick={() => router.back()}
        >
          Batal
        </Button>
        <Button
          type="submit"
          loading={isSubmitting}
          disabled={isSubmitting}
        >
          {isSubmitting ? "Menyimpan..." : "Simpan Soal"}
        </Button>
      </div>
    </form>
  );
}
