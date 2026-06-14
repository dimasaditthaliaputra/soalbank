"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useToast } from "@/components/ui/Toast";
import { mataKuliahSchema, type MataKuliahFormValues } from "@/lib/schemas/mata-kuliah.schema";
import { saveLocalAndEnqueue } from "@/lib/services/sync.service";
import { generateId, slugify } from "@/lib/utils/helpers";
import { ROUTES } from "@/lib/constants";
import type { MataKuliah } from "@/types";

export function MataKuliahForm() {
  const router = useRouter();
  const { toast } = useToast();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<MataKuliahFormValues>({
    resolver: zodResolver(mataKuliahSchema),
    defaultValues: {
      nama: "",
      deskripsi: "",
      slug: "",
      created_by: "anonymous",
    },
  });

  const namaValue = watch("nama");

  const onSubmit = async (data: MataKuliahFormValues) => {
    try {
      const now = new Date().toISOString();
      const slug = data.slug?.trim() || slugify(data.nama);
      const mataKuliah: MataKuliah = {
        id: generateId(),
        nama: data.nama,
        slug,
        deskripsi: data.deskripsi ?? null,
        created_by: data.created_by ?? "anonymous",
        created_at: now,
        updated_at: now,
        question_count: 0,
      };

      await saveLocalAndEnqueue("mata_kuliah", "create", mataKuliah);

      toast({
        variant: "success",
        title: "Mata kuliah berhasil dibuat!",
        description: "Mata kuliah sudah tersimpan dan akan disinkronkan.",
        action: {
          label: "Tambah Soal",
          onClick: () =>
            router.push(`${ROUTES.kontribusiSoal}?mata_kuliah_id=${mataKuliah.id}`),
        },
      });

      router.push(ROUTES.mataKuliahDetail(slug));
    } catch (err) {
      toast({
        variant: "error",
        title: "Gagal membuat mata kuliah",
        description: err instanceof Error ? err.message : "Terjadi kesalahan.",
      });
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
      <Card>
        <h2 className="text-base font-semibold text-slate-900 mb-4">Detail Mata Kuliah</h2>
        <div className="space-y-4">
          <Input
            id="nama"
            label="Nama Mata Kuliah"
            required
            placeholder="Contoh: Algoritma dan Pemrograman"
            error={errors.nama?.message}
            {...register("nama")}
          />

          <Input
            id="slug"
            label="Slug URL"
            placeholder={namaValue ? slugify(namaValue) : "auto-generate dari nama"}
            helperText="URL-friendly identifier. Kosongkan untuk auto-generate dari nama."
            error={errors.slug?.message}
            {...register("slug")}
          />

          <Textarea
            id="deskripsi"
            label="Deskripsi"
            placeholder="Deskripsi singkat tentang mata kuliah ini..."
            rows={3}
            error={errors.deskripsi?.message}
            {...register("deskripsi")}
          />
        </div>
      </Card>

      <div className="flex flex-col sm:flex-row gap-3 justify-end">
        <Button type="button" variant="secondary" onClick={() => router.back()}>
          Batal
        </Button>
        <Button type="submit" loading={isSubmitting} disabled={isSubmitting}>
          {isSubmitting ? "Membuat..." : "Buat Mata Kuliah"}
        </Button>
      </div>
    </form>
  );
}
