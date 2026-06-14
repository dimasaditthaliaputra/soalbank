"use client";

import { useState, useCallback } from "react";
import { Sparkles, Upload, FileText, Code2, RefreshCw, Save, Eye, Key, Image as ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Textarea } from "@/components/ui/Textarea";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { useToast } from "@/components/ui/Toast";
import { saveLocalAndEnqueue } from "@/lib/services/sync.service";
import { generateId, slugify } from "@/lib/utils/helpers";
import type { AIOutputType, MataKuliah, Question, Difficulty } from "@/types";

type InputType = "teks" | "html" | "gambar";
type UIStep = "input" | "preview";

const INPUT_TYPE_OPTIONS: Array<{ value: InputType; label: string; icon: React.ElementType; desc: string }> = [
  {
    value: "teks",
    label: "Teks Bebas",
    icon: FileText,
    desc: "Paste teks soal langsung",
  },
  {
    value: "html",
    label: "HTML/Markdown",
    icon: Code2,
    desc: "Paste konten dari web/LMS",
  },
  {
    value: "gambar",
    label: "Gambar / Foto",
    icon: ImageIcon,
    desc: "Upload foto atau screenshot soal",
  },
];

export default function AIGeneratorPage() {
  const { toast } = useToast();
  const [step, setStep] = useState<UIStep>("input");
  const [inputType, setInputType] = useState<InputType>("teks");
  const [content, setContent] = useState("");
  const [apiKey, setApiKey] = useState("");
  const [showApiKey, setShowApiKey] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [retryInfo, setRetryInfo] = useState<{ attempt: number; error: string } | null>(null);
  const [result, setResult] = useState<AIOutputType | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const handleImageFile = useCallback((file: File) => {
    if (file.size > 5 * 1024 * 1024) {
      toast({ variant: "error", title: "File terlalu besar", description: "Ukuran maksimal gambar adalah 5MB." });
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => {
      setContent(reader.result as string);
      setInputType("gambar");
    };
    reader.readAsDataURL(file);
  }, [toast]);

  const handleTextFile = useCallback((file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      setContent(text);
      if (file.name.endsWith(".html") || file.name.endsWith(".htm")) {
        setInputType("html");
      } else {
        setInputType("teks");
      }
    };
    reader.readAsText(file);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (!file) return;

      if (file.type.startsWith("image/")) {
        handleImageFile(file);
      } else {
        handleTextFile(file);
      }
    },
    [handleImageFile, handleTextFile]
  );

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleImageFile(file);
  };

  const handleGenerate = useCallback(async () => {
    if (!content.trim()) {
      toast({ variant: "warning", title: "Konten kosong", description: "Masukkan teks soal terlebih dahulu." });
      return;
    }

    setIsLoading(true);
    setRetryInfo(null);

    try {
      const res = await fetch("/api/ai-generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          inputType,
          content,
          apiKey: apiKey || undefined,
        }),
      });

      const json = await res.json() as { success: boolean; data?: AIOutputType; error?: { message: string } };

      if (!json.success || !json.data) {
        throw new Error(json.error?.message ?? "Generate gagal");
      }

      setResult(json.data);
      setStep("preview");
      toast({ variant: "success", title: "Generate berhasil!", description: "Periksa dan edit hasil sebelum menyimpan." });
    } catch (err) {
      toast({
        variant: "error",
        title: "Generate gagal",
        description: err instanceof Error ? err.message : "Terjadi kesalahan.",
      });
    } finally {
      setIsLoading(false);
    }
  }, [content, inputType, apiKey, toast]);

  const handleSave = useCallback(async () => {
    if (!result) return;
    setIsSaving(true);
    try {
      const now = new Date().toISOString();
      let saved = 0;

      for (const mkData of result.mata_kuliah) {
        const mk: MataKuliah = {
          id: generateId(),
          nama: mkData.nama,
          slug: slugify(mkData.nama),
          deskripsi: mkData.deskripsi ?? null,
          created_by: "ai-generator",
          created_at: now,
          updated_at: now,
          question_count: mkData.questions.length,
        };
        await saveLocalAndEnqueue("mata_kuliah", "create", mk);

        for (const qData of mkData.questions) {
          const q: Question = {
            id: generateId(),
            mata_kuliah_id: mk.id,
            question: qData.question,
            options: qData.options ?? [],
            answer: qData.answer,
            explanation: qData.explanation ?? null,
            tags: qData.tags ?? [],
            difficulty: (qData.difficulty as Difficulty) ?? null,
            created_by: "ai-generator",
            sync_status: "pending",
            created_at: now,
            updated_at: now,
          };
          await saveLocalAndEnqueue("question", "create", q);
          saved++;
        }
      }

      toast({
        variant: "success",
        title: "Berhasil disimpan!",
        description: `${saved} soal tersimpan dan akan disinkronkan.`,
      });
      setStep("input");
      setContent("");
      setResult(null);
    } catch (err) {
      toast({
        variant: "error",
        title: "Gagal menyimpan",
        description: err instanceof Error ? err.message : "Terjadi kesalahan.",
      });
    } finally {
      setIsSaving(false);
    }
  }, [result, toast]);

  const totalQuestions = result?.mata_kuliah.reduce((sum, mk) => sum + mk.questions.length, 0) ?? 0;

  return (
    <div className="max-w-3xl mx-auto px-4 md:px-8 py-8">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-xl bg-yellow-100 flex items-center justify-center">
            <Sparkles size={22} className="text-yellow-600" aria-hidden="true" />
          </div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900">AI JSON Generator</h1>
        </div>
        <p className="text-slate-600 text-sm">
          Konversi teks, HTML, atau konten soal menjadi data terstruktur menggunakan Google Gemini.
          Hasil dapat diperiksa dan diedit sebelum disimpan.
        </p>
      </div>

      {/* Step 1: Input */}
      {step === "input" && (
        <div className="space-y-6">
          {/* Input type selector */}
          <Card>
            <h2 className="font-semibold text-slate-900 mb-3">Jenis Input</h2>
            <div className="grid grid-cols-2 gap-3">
              {INPUT_TYPE_OPTIONS.map(({ value, label, icon: Icon, desc }) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setInputType(value)}
                  className={[
                    "flex flex-col items-start gap-2 p-4 rounded-xl border-2 transition-all text-left",
                    inputType === value
                      ? "border-blue-500 bg-blue-50"
                      : "border-slate-200 hover:border-blue-200 hover:bg-slate-50",
                  ].join(" ")}
                >
                  <Icon size={20} className={inputType === value ? "text-blue-600" : "text-slate-500"} aria-hidden="true" />
                  <div>
                    <p className={`font-semibold text-sm ${inputType === value ? "text-blue-700" : "text-slate-900"}`}>
                      {label}
                    </p>
                    <p className="text-xs text-slate-500">{desc}</p>
                  </div>
                </button>
              ))}
            </div>
          </Card>

          {/* Content input */}
          <Card>
            {inputType === "gambar" ? (
              <div
                onDrop={handleDrop}
                onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                onDragLeave={() => setIsDragging(false)}
                className={[
                  "border-2 border-dashed rounded-xl p-8 text-center transition-colors",
                  isDragging
                    ? "border-blue-400 bg-blue-50"
                    : "border-slate-200 hover:border-blue-300 hover:bg-slate-50",
                ].join(" ")}
              >
                {content && content.startsWith("data:image/") ? (
                  <div className="space-y-4">
                    <div className="relative max-h-64 overflow-hidden rounded-lg border border-slate-200 mx-auto max-w-md">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={content} alt="Preview soal" className="w-full h-auto object-contain mx-auto" />
                    </div>
                    <div className="flex gap-3 justify-center">
                      <label htmlFor="file-input-change">
                        <span className="inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-semibold border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 cursor-pointer">
                          Ganti Gambar
                        </span>
                        <input
                          id="file-input-change"
                          type="file"
                          accept="image/*"
                          className="sr-only"
                          onChange={handleImageUpload}
                        />
                      </label>
                      <Button variant="secondary" onClick={() => setContent("")}>Hapus</Button>
                    </div>
                  </div>
                ) : (
                  <div>
                    <ImageIcon size={40} className="text-blue-400 mx-auto mb-4" aria-hidden="true" />
                    <p className="font-semibold text-slate-900 mb-1">
                      {isDragging ? "Lepaskan gambar di sini" : "Drag & drop foto/screenshot soal"}
                    </p>
                    <p className="text-slate-500 text-sm mb-4">atau klik untuk browse file</p>
                    <label htmlFor="file-input-image">
                      <span className="inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-semibold border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 cursor-pointer">
                        <Upload size={16} className="mr-2" aria-hidden="true" />
                        Pilih Gambar
                      </span>
                      <input
                        id="file-input-image"
                        type="file"
                        accept="image/*"
                        className="sr-only"
                        onChange={handleImageUpload}
                      />
                    </label>
                    <p className="text-xs text-slate-400 mt-4">Maksimal 5MB · Format PNG, JPG, JPEG</p>
                  </div>
                )}
              </div>
            ) : (
              <div
                onDrop={handleDrop}
                onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                onDragLeave={() => setIsDragging(false)}
                className={isDragging ? "ring-2 ring-blue-400 rounded-lg p-0.5" : ""}
              >
                <Textarea
                  id="content"
                  label={
                    <div className="flex items-center justify-between w-full">
                      <span>Konten Soal</span>
                      <span className="text-[10px] text-slate-400 font-normal">Mendukung drag & drop file teks/HTML</span>
                    </div>
                  }
                  required
                  placeholder={
                    inputType === "teks"
                      ? "Paste teks soal di sini...\n\nContoh:\n1. Apa itu algoritma?\na) Langkah penyelesaian\nb) Bahasa pemrograman\nJawaban: a"
                      : "Paste konten HTML atau Markdown dari website/LMS..."
                  }
                  rows={10}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                />
              </div>
            )}
          </Card>

          {/* API Key (if no server env key) */}
          <Card>
            <div className="flex items-center gap-2 mb-3">
              <Key size={16} className="text-slate-500" aria-hidden="true" />
              <h2 className="font-semibold text-slate-900 text-sm">API Key Gemini</h2>
              <Badge variant="accent" className="text-xs">Opsional</Badge>
            </div>
            <Input
              id="api-key"
              type={showApiKey ? "text" : "password"}
              placeholder="Kosongkan jika sudah dikonfigurasi di server"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              helperText="Jika server belum dikonfigurasi GEMINI_API_KEY, isi dengan API key Anda. Tidak disimpan ke server."
            />
            <button
              type="button"
              onClick={() => setShowApiKey(!showApiKey)}
              className="text-xs text-blue-600 hover:underline mt-1"
            >
              {showApiKey ? "Sembunyikan" : "Tampilkan"} API Key
            </button>
          </Card>

          {retryInfo && (
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-sm text-amber-700">
              Percobaan {retryInfo.attempt}: {retryInfo.error}
            </div>
          )}

          <Button
            fullWidth
            variant="accent"
            size="lg"
            onClick={handleGenerate}
            loading={isLoading}
            disabled={!content.trim() || isLoading}
          >
            <Sparkles size={18} aria-hidden="true" />
            {isLoading ? "Generating..." : "Generate dengan AI"}
          </Button>
        </div>
      )}

      {/* Step 2: Preview */}
      {step === "preview" && result && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-semibold text-slate-900">Hasil Generate</h2>
              <p className="text-sm text-slate-500">
                {result.mata_kuliah.length} mata kuliah · {totalQuestions} soal
              </p>
            </div>
            <div className="flex gap-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setStep("input")}
              >
                <RefreshCw size={14} aria-hidden="true" />
                Generate Ulang
              </Button>
              <Button
                size="sm"
                onClick={handleSave}
                loading={isSaving}
                disabled={isSaving}
              >
                <Save size={14} aria-hidden="true" />
                Simpan Semua
              </Button>
            </div>
          </div>

          {result.mata_kuliah.map((mk, mkIdx) => (
            <Card key={mkIdx}>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center text-blue-700 font-bold text-sm">
                  {mk.nama.slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900">{mk.nama}</h3>
                  {mk.deskripsi && (
                    <p className="text-xs text-slate-500">{mk.deskripsi}</p>
                  )}
                </div>
                <Badge variant="default" className="ml-auto">{mk.questions.length} soal</Badge>
              </div>

              <div className="space-y-3">
                {mk.questions.map((q, qIdx) => (
                  <div key={qIdx} className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                    <p className="text-sm font-medium text-slate-900 mb-2 leading-relaxed">
                      {qIdx + 1}. {q.question}
                    </p>
                    {q.options.length > 0 && (
                      <div className="space-y-1 mb-2">
                        {q.options.map((opt) => (
                          <div key={opt.key} className={`text-xs flex gap-2 ${opt.key === q.answer ? "text-green-700 font-medium" : "text-slate-600"}`}>
                            <span className="font-bold">{opt.key}.</span>
                            <span>{opt.text} {opt.key === q.answer ? "✓" : ""}</span>
                          </div>
                        ))}
                      </div>
                    )}
                    <div className="flex items-center gap-2 flex-wrap">
                      <Badge variant="success" className="text-xs">Jawaban: {q.answer}</Badge>
                      {q.difficulty && <Badge variant={q.difficulty as "easy" | "medium" | "hard"} className="text-xs">{q.difficulty}</Badge>}
                      {q.tags.map((tag) => (
                        <span key={tag} className="text-[10px] text-blue-600 bg-blue-50 rounded-full px-2 py-0.5">#{tag}</span>
                      ))}
                    </div>
                    {q.explanation && (
                      <p className="text-xs text-slate-500 mt-2 italic">{q.explanation}</p>
                    )}
                  </div>
                ))}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
