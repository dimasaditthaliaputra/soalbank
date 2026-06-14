"use client";

import { useState, useCallback } from "react";
import { Upload, FileJson, CheckCircle, XCircle, AlertTriangle, ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { useToast } from "@/components/ui/Toast";
import { validateImportFile, validateImportPayload, readFileAsText } from "@/lib/services/import.service";
import { saveLocalAndEnqueue } from "@/lib/services/sync.service";
import { generateId, slugify } from "@/lib/utils/helpers";
import type { ImportResult, ImportMataKuliahItem, MataKuliah, Question, Difficulty } from "@/types";

type Step = "upload" | "preview" | "done";

export default function ImportPage() {
  const { toast } = useToast();
  const [step, setStep] = useState<Step>("upload");
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [parseResult, setParseResult] = useState<{
    payload: ImportMataKuliahItem[] | null;
    summary: ImportResult;
    errors: Array<{ path: string; message: string }>;
  } | null>(null);
  const [showErrors, setShowErrors] = useState(false);
  const [importResult, setImportResult] = useState<ImportResult | null>(null);

  const handleFile = useCallback(async (file: File) => {
    setIsLoading(true);
    try {
      validateImportFile(file);
      const text = await readFileAsText(file);
      const { valid, payload, errors, summary } = validateImportPayload(text);
      setParseResult({
        payload: payload?.mata_kuliah ?? null,
        summary,
        errors,
      });
      setStep("preview");
    } catch (err) {
      toast({
        variant: "error",
        title: "File tidak valid",
        description: err instanceof Error ? err.message : "Gagal membaca file.",
      });
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) void handleFile(file);
    },
    [handleFile]
  );

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) void handleFile(file);
  };

  const handleConfirmImport = async () => {
    if (!parseResult?.payload) return;
    setIsLoading(true);
    try {
      const now = new Date().toISOString();
      let totalSaved = 0;

      for (const mkData of parseResult.payload) {
        const mk: MataKuliah = {
          id: generateId(),
          nama: mkData.nama,
          slug: slugify(mkData.nama),
          deskripsi: mkData.deskripsi ?? null,
          created_by: "import",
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
            created_by: "import",
            sync_status: "pending",
            created_at: now,
            updated_at: now,
          };
          await saveLocalAndEnqueue("question", "create", q);
          totalSaved++;
        }
      }

      setImportResult({
        ...parseResult.summary,
        valid_questions: totalSaved,
      });
      setStep("done");
      toast({
        variant: "success",
        title: "Import berhasil!",
        description: `${totalSaved} soal berhasil disimpan dan akan disinkronkan.`,
      });
    } catch (err) {
      toast({
        variant: "error",
        title: "Import gagal",
        description: err instanceof Error ? err.message : "Terjadi kesalahan.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 md:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-2xl md:text-3xl font-bold text-slate-900 mb-2">Import JSON</h1>
        <p className="text-slate-600 text-sm">
          Upload file JSON berisi data mata kuliah dan soal. Sistem akan memvalidasi setiap item
          sebelum disimpan.
        </p>
      </div>

      {/* Step 1: Upload */}
      {step === "upload" && (
        <Card>
          <div
            onDrop={handleDrop}
            onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
            onDragLeave={() => setIsDragging(false)}
            className={[
              "border-2 border-dashed rounded-xl p-10 text-center transition-colors",
              isDragging
                ? "border-blue-400 bg-blue-50"
                : "border-slate-200 hover:border-blue-300 hover:bg-slate-50",
            ].join(" ")}
          >
            <FileJson size={40} className="text-blue-400 mx-auto mb-4" aria-hidden="true" />
            <p className="font-semibold text-slate-900 mb-1">
              {isDragging ? "Lepaskan file di sini" : "Drag & drop file JSON"}
            </p>
            <p className="text-slate-500 text-sm mb-4">atau klik untuk browse file</p>
            <label htmlFor="file-input">
              <Button
                variant="secondary"
                as="span"
                loading={isLoading}
                className="cursor-pointer"
              >
                <Upload size={16} aria-hidden="true" />
                Pilih File JSON
              </Button>
              <input
                id="file-input"
                type="file"
                accept=".json,application/json"
                className="sr-only"
                onChange={handleFileInput}
              />
            </label>
            <p className="text-xs text-slate-400 mt-4">Maksimal 5MB · Format .json</p>
          </div>

          {/* Format help */}
          <details className="mt-4">
            <summary className="text-sm text-slate-600 cursor-pointer hover:text-blue-600 transition-colors">
              Lihat format JSON yang diharapkan
            </summary>
            <pre className="mt-2 p-3 bg-slate-50 rounded-xl text-xs text-slate-700 overflow-x-auto">
{`{
  "mata_kuliah": [
    {
      "nama": "Algoritma",
      "questions": [
        {
          "question": "Apa itu algoritma?",
          "options": [
            { "key": "A", "text": "Langkah penyelesaian" },
            { "key": "B", "text": "Bahasa pemrograman" }
          ],
          "answer": "A",
          "explanation": "...",
          "tags": ["algoritma"],
          "difficulty": "easy"
        }
      ]
    }
  ]
}`}
            </pre>
          </details>
        </Card>
      )}

      {/* Step 2: Preview */}
      {step === "preview" && parseResult && (
        <div className="space-y-6">
          {/* Summary */}
          <Card>
            <h2 className="font-semibold text-slate-900 mb-4">Ringkasan Validasi</h2>
            <div className="grid grid-cols-2 gap-4">
              <div className="p-3 rounded-xl bg-green-50 text-center">
                <p className="text-2xl font-bold text-green-700">
                  {parseResult.summary.valid_mata_kuliah}
                </p>
                <p className="text-xs text-green-600">Mata Kuliah Valid</p>
              </div>
              <div className="p-3 rounded-xl bg-green-50 text-center">
                <p className="text-2xl font-bold text-green-700">
                  {parseResult.summary.valid_questions}
                </p>
                <p className="text-xs text-green-600">Soal Valid</p>
              </div>
            </div>

            {parseResult.errors.length > 0 && (
              <div className="mt-4">
                <button
                  onClick={() => setShowErrors(!showErrors)}
                  className="flex items-center gap-2 text-sm text-red-600 font-medium"
                >
                  <AlertTriangle size={16} aria-hidden="true" />
                  {parseResult.errors.length} error ditemukan
                  {showErrors ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                </button>
                {showErrors && (
                  <ul className="mt-2 space-y-1">
                    {parseResult.errors.map((err, i) => (
                      <li key={i} className="text-xs text-red-600 bg-red-50 rounded-lg p-2">
                        <span className="font-mono text-red-700">{err.path}:</span> {err.message}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </Card>

          {/* Preview list */}
          {parseResult.payload && (
            <Card>
              <h2 className="font-semibold text-slate-900 mb-3">Preview Data</h2>
              <ul className="space-y-2">
                {parseResult.payload.map((mk, i) => (
                  <li key={i} className="flex items-center justify-between p-2 rounded-lg bg-slate-50">
                    <span className="text-sm font-medium text-slate-900">{mk.nama}</span>
                    <Badge variant="default">{mk.questions.length} soal</Badge>
                  </li>
                ))}
              </ul>
            </Card>
          )}

          <div className="flex gap-3 justify-end">
            <Button variant="secondary" onClick={() => setStep("upload")}>
              Ganti File
            </Button>
            <Button
              onClick={handleConfirmImport}
              loading={isLoading}
              disabled={!parseResult.payload || isLoading}
            >
              {isLoading ? "Menyimpan..." : "Konfirmasi Import"}
            </Button>
          </div>
        </div>
      )}

      {/* Step 3: Done */}
      {step === "done" && importResult && (
        <Card>
          <div className="text-center py-8">
            <CheckCircle size={48} className="text-green-500 mx-auto mb-4" aria-hidden="true" />
            <h2 className="text-xl font-semibold text-slate-900 mb-2">Import Berhasil!</h2>
            <p className="text-slate-600 text-sm mb-6">
              {importResult.valid_questions} soal berhasil disimpan lokal dan akan disinkronkan ke server.
            </p>
            <Button onClick={() => setStep("upload")}>Import Lagi</Button>
          </div>
        </Card>
      )}
    </div>
  );
}
