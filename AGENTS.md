# agent.md
## Panduan Pengembangan AI Agent — SoalBank

Dokumen ini adalah acuan wajib bagi AI coding agent (dan kontributor manusia) saat menulis, mengedit, atau me-review kode pada proyek SoalBank. Semua kode yang dihasilkan **harus konsisten** dengan PRD.md dan design.md.

---

## 1. Coding Standards

- Bahasa: **TypeScript strict mode** (`"strict": true` di `tsconfig.json`). Tidak ada `any` kecuali benar-benar tidak terhindarkan, dan jika ada wajib diberi komentar alasan.
- Gunakan **ES Modules**, hindari `require`.
- Gunakan **named export** untuk utilitas/komponen reusable; **default export** hanya untuk komponen halaman (`page.tsx`, `layout.tsx`) sesuai konvensi Next.js.
- Hindari magic numbers/strings — gunakan konstanta di `lib/constants/`.
- Setiap fungsi publik (exported) harus memiliki tipe parameter & return value eksplisit.
- Gunakan `async/await`, hindari `.then()` chaining berlebih.
- Maksimal panjang fungsi ~50 baris; jika lebih, pecah menjadi fungsi helper.
- Hindari deeply nested ternary; gunakan early return.
- Format kode otomatis dengan Prettier; lint dengan ESLint (konfigurasi `next/core-web-vitals` + `@typescript-eslint`).

---

## 2. Folder Structure

```
soalbank/
├── app/
│   ├── (marketing)/
│   │   ├── page.tsx                 # Landing Page
│   │   └── about/page.tsx
│   ├── (main)/
│   │   ├── home/page.tsx
│   │   ├── mata-kuliah/
│   │   │   ├── page.tsx             # Daftar Mata Kuliah
│   │   │   └── [slug]/
│   │   │       ├── page.tsx         # Detail Mata Kuliah
│   │   │       └── soal/[id]/page.tsx # Detail Soal
│   │   ├── kontribusi/
│   │   │   ├── soal/page.tsx        # Tambah Soal
│   │   │   └── mata-kuliah/page.tsx # Tambah Mata Kuliah
│   │   ├── import/page.tsx          # Import JSON
│   │   ├── ai-generator/page.tsx    # AI Generator
│   │   └── search/page.tsx          # Search Result
│   ├── api/
│   │   ├── mata-kuliah/route.ts
│   │   ├── mata-kuliah/[slug]/route.ts
│   │   ├── questions/route.ts
│   │   ├── questions/[id]/route.ts
│   │   ├── search/route.ts
│   │   ├── import/route.ts
│   │   ├── ai-generate/route.ts
│   │   └── sync/route.ts
│   ├── layout.tsx
│   └── globals.css
├── components/
│   ├── ui/                          # Reusable primitives (Button, Card, Modal, Badge, dll)
│   ├── layout/                      # Navbar, Sidebar, Footer
│   ├── question/                    # QuestionCard, QuestionDetail, AnswerKey
│   ├── mata-kuliah/                 # MataKuliahCard, MataKuliahList
│   ├── contribution/                # SoalForm, MataKuliahForm
│   ├── search/                      # SearchBar, SearchFilters, SearchResultList
│   ├── ai-generator/                # AIInputPanel, JSONPreview
│   ├── sync/                        # SyncStatusIndicator, ConflictDialog
│   └── feedback/                    # Toast, EmptyState, Skeleton, Dialog
├── lib/
│   ├── supabase/
│   │   ├── client.ts                # Supabase client (browser)
│   │   ├── server.ts                # Supabase client (server)
│   │   └── queries/                 # Query functions per entity
│   ├── repositories/                # Repository pattern (data access abstraction)
│   │   ├── mata-kuliah.repository.ts
│   │   └── question.repository.ts
│   ├── services/                    # Business logic
│   │   ├── sync.service.ts
│   │   ├── search.service.ts
│   │   ├── ai-generator.service.ts
│   │   └── import.service.ts
│   ├── storage/
│   │   ├── local-db.ts              # IndexedDB wrapper (offline storage)
│   │   └── sync-queue.ts            # Sync queue management
│   ├── schemas/                     # Zod schemas
│   │   ├── question.schema.ts
│   │   ├── mata-kuliah.schema.ts
│   │   └── ai-output.schema.ts
│   ├── hooks/                       # Custom React hooks
│   ├── utils/                       # Pure helper functions
│   └── constants/
├── types/                           # Shared TypeScript types/interfaces
├── public/
├── data/                            # Contoh & seed JSON dataset
├── tests/
├── agent.md
├── design.md
├── PRD.md
└── README.md
```

---

## 3. Naming Convention

| Item | Konvensi | Contoh |
|------|----------|--------|
| File komponen | PascalCase | `QuestionCard.tsx` |
| File non-komponen (util, service, hook) | kebab-case | `sync-queue.ts`, `use-sync-status.ts` |
| Folder | kebab-case | `ai-generator/` |
| Komponen React | PascalCase | `function QuestionCard()` |
| Hooks | camelCase, prefix `use` | `useSyncStatus()` |
| Variabel & fungsi | camelCase | `getQuestionById` |
| Konstanta global | UPPER_SNAKE_CASE | `MAX_RETRY_ATTEMPTS` |
| Tipe & Interface | PascalCase, tanpa prefix `I` | `Question`, `MataKuliah` |
| Zod schema | camelCase + suffix `Schema` | `questionSchema` |
| Enum | PascalCase, value UPPER_SNAKE_CASE | `enum SyncStatus { PENDING, SYNCED }` |
| Route segment dinamis | `[param]` sesuai Next.js | `[slug]`, `[id]` |
| API response type | suffix `Response`/`Payload` | `QuestionListResponse` |

---

## 4. Architecture Rules

1. **Server Components by default.** Gunakan Client Component (`"use client"`) hanya jika membutuhkan: state, effect, event handler browser, akses local storage/IndexedDB, atau library client-only.
2. **Data fetching** di Server Components menggunakan repository layer langsung (tidak lewat fetch ke API route sendiri) untuk efisiensi; API routes disediakan untuk kebutuhan client-side (sync, AI generator, import).
3. **Business logic tidak boleh berada di komponen UI.** Komponen hanya menangani presentasi & event handling; logika dipanggil dari `lib/services/`.
4. **Repository pattern**: semua akses Supabase/local DB melalui `lib/repositories/`. Service layer memanggil repository, tidak langsung memanggil Supabase client.
5. **Service pattern**: orkestrasi logika bisnis (validasi, transformasi, sync, AI call) berada di `lib/services/`.
6. Gunakan **Partial Prerendering (PPR)** pada halaman dengan campuran konten statis (layout, navigasi) dan dinamis (daftar soal real-time) — bungkus bagian dinamis dengan `<Suspense>`.
7. Gunakan **Next.js caching** (`fetch` cache, `revalidateTag`, `revalidatePath`) untuk data mata kuliah yang jarang berubah; data soal terbaru gunakan revalidasi lebih pendek atau on-demand.
8. Hindari circular dependency antar layer: `components → lib/services → lib/repositories → lib/supabase|storage`.

---

## 5. Component Rules

1. Setiap komponen reusable di `components/ui/` harus generic, tanpa dependensi ke domain spesifik (tidak hardcode "soal"/"mata kuliah").
2. Props komponen didefinisikan dengan `interface XxxProps` di file yang sama atau di `types/` jika dipakai lintas komponen.
3. Komponen tidak boleh memanggil Supabase/IndexedDB langsung — gunakan hooks (`lib/hooks/`) yang membungkus service layer.
4. Gunakan `children` & composition daripada prop boolean berlebihan untuk variasi tampilan.
5. Setiap komponen interaktif harus menangani 3 state utama bila relevan: loading (Skeleton), empty (EmptyState), error (Toast/inline message).
6. Komponen form menggunakan **React Hook Form** + **Zod resolver** (`@hookform/resolvers/zod`).
7. Tidak ada inline style kecuali untuk nilai dinamis yang tidak dapat diekspresikan via Tailwind (misal lebar progress bar dinamis).

---

## 6. State Management Rules

1. **Local UI state** (toggle, input form sementara): `useState`/`useReducer` di komponen client.
2. **Server data / cache**: gunakan React Server Components + Next.js cache sebagai sumber utama; untuk client-side data yang sering berubah (status sync, hasil search interaktif), gunakan lightweight client state (React Context atau library state ringan seperti Zustand) — pilih satu dan konsisten di seluruh app.
3. **Offline data & sync queue**: dikelola oleh `lib/storage/local-db.ts` dan `lib/storage/sync-queue.ts`, diekspos ke komponen via custom hooks (`useLocalQuestions`, `useSyncQueue`).
4. Hindari prop drilling lebih dari 2 level — gunakan Context untuk state yang dibutuhkan banyak komponen (misal `SyncStatusContext`).
5. Tidak menyimpan data sensitif (API key Gemini) di state yang dapat di-serialize ke server; simpan di IndexedDB/local storage client-only.

---

## 7. Supabase Rules

1. Dua client terpisah: `lib/supabase/client.ts` (browser, anon key) dan `lib/supabase/server.ts` (server, dapat menggunakan service role hanya di API routes yang membutuhkan, tidak pernah diekspos ke client).
2. Semua query terhadap tabel `mata_kuliah` dan `questions` melalui fungsi di `lib/supabase/queries/` — tidak ada raw query tersebar di komponen/route.
3. Wajib mengaktifkan **Row Level Security (RLS)** pada semua tabel; setiap query baru harus diuji terhadap policy RLS yang berlaku.
4. Gunakan **generated column `search_vector`** untuk FTS — jangan generate tsvector secara manual di application layer.
5. Operasi tulis dari client (offline sync) harus idempotent — gunakan `upsert` dengan `id` (UUID yang sudah digenerate di client saat offline) sebagai conflict key.
6. Jangan melakukan operasi N+1 query — gunakan join/select relasi Supabase (`select=*, questions(*)`).
7. Migration schema disimpan sebagai file SQL bernomor urut di `supabase/migrations/`.

---

## 8. JSON Rules

1. Struktur JSON wajib mengikuti skema pada PRD.md bagian Data Structure — lihat `lib/schemas/`.
2. Setiap file/objek JSON yang diproses (import, AI output, local storage) **harus divalidasi dengan Zod** sebelum digunakan atau disimpan.
3. ID (`mata_kuliah.id`, `questions.id`) harus berupa UUID v4, digenerate di client untuk mendukung offline-first dan idempotent sync.
4. Field `options` untuk soal non-pilihan-ganda dapat berupa array kosong `[]`, tidak `null`.
5. Field `tags` selalu array string (boleh kosong), tidak boleh string tunggal dipisah koma.
6. `created_by` berisi identitas kontributor (user id atau label "anonymous" jika tanpa login pada versi awal — disesuaikan dengan strategi auth final).
7. Jangan menyimpan field tambahan yang tidak ada di skema tanpa memperbarui skema Zod dan migration terlebih dahulu.

---

## 9. AI Rules (Gemini Integration)

1. Semua interaksi dengan Gemini API melalui `lib/services/ai-generator.service.ts` — tidak memanggil Gemini langsung dari komponen.
2. Prompt template disimpan terpisah (`lib/services/prompts/ai-generator.prompt.ts`) agar mudah diiterasi tanpa mengubah logika service.
3. Prompt harus secara eksplisit menentukan: format output JSON sesuai skema, larangan menambahkan teks di luar JSON, instruksi escaping karakter khusus.
4. Output Gemini **selalu** divalidasi dengan Zod schema (`ai-output.schema.ts`) sebelum ditampilkan ke preview.
5. Jika validasi gagal: kirim ulang request dengan menambahkan pesan error Zod ke prompt sebagai instruksi koreksi — maksimal **3 percobaan** (`MAX_AI_RETRY = 3`).
6. Jika setelah retry maksimum masih gagal: tampilkan pesan ke user beserta raw output (untuk debugging/manual fix), jangan auto-save.
7. API Key Gemini: jika disediakan environment server-side, gunakan dari `process.env.GEMINI_API_KEY` (server only). Jika user menyediakan key sendiri di client, kirim request dari client ke Gemini langsung atau via API route proxy — key tidak pernah disimpan di database/log server.
8. Hasil AI generator selalu melalui tahap **preview & edit manual** sebelum masuk sync queue — tidak ada auto-commit langsung ke Supabase.

---

## 10. API Rules

1. Semua API route berada di `app/api/**/route.ts`, menggunakan Next.js Route Handlers.
2. Setiap route handler: validasi input dengan Zod → panggil service layer → kembalikan response format konsisten (lihat PRD.md bagian API Design).
3. Gunakan HTTP status code yang sesuai: `200` sukses, `201` created, `400` validasi gagal, `404` not found, `409` conflict, `429` rate limit, `500` server error.
4. Tidak ada logika bisnis di dalam route handler — handler hanya orkestrasi (parse request → service → response).
5. Endpoint yang menerima banyak data (import, sync) harus mendukung batch processing dengan laporan per-item (sukses/gagal).
6. Implementasikan rate limiting sederhana (misal berbasis IP + in-memory/Upstash) untuk `/api/ai-generate` dan `/api/import`.

---

## 11. Git Convention

1. Branch utama: `main` (production-ready), `develop` (integrasi).
2. Branch fitur: `feature/<nama-fitur>`, contoh: `feature/ai-json-generator`.
3. Branch perbaikan: `fix/<deskripsi-singkat>`.
4. Branch chore/refactor: `chore/<deskripsi>`, `refactor/<deskripsi>`.
5. Setiap PR wajib: deskripsi perubahan, referensi issue/task, screenshot UI (jika ada perubahan visual), checklist testing.
6. Tidak melakukan force-push ke `main`/`develop`.
7. Squash merge untuk feature branch ke `develop`.

---

## 12. Commit Convention

Menggunakan **Conventional Commits**:

```
<type>(<scope>): <deskripsi singkat>

[body opsional]
```

Type yang digunakan: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `chore`, `build`.

Contoh:
```
feat(ai-generator): tambah retry otomatis saat validasi JSON gagal
fix(sync): perbaiki conflict resolution saat updated_at sama
docs(prd): tambahkan acceptance criteria untuk fitur search
refactor(repository): pisahkan query mata kuliah dari question repository
```

Scope merujuk pada modul/folder terkait (`ai-generator`, `sync`, `search`, `contribution`, `ui`, dll).

---

## 13. Testing Rules

1. **Unit test** untuk: Zod schemas, service layer (`sync.service`, `ai-generator.service`, `import.service`), utility functions — menggunakan Vitest/Jest.
2. **Integration test** untuk API routes — mock Supabase client.
3. **Component test** untuk komponen kritikal (SoalForm, JSONPreview, SyncStatusIndicator) — React Testing Library.
4. Test wajib mencakup skenario: input valid, input invalid, offline mode, sync conflict, AI output invalid (retry path).
5. Setiap bug fix harus disertai regression test.
6. Target minimum coverage: 70% untuk `lib/services` dan `lib/schemas`.

---

## 14. Performance Rules

1. Gunakan **Partial Prerendering** untuk halaman daftar mata kuliah & detail soal — shell statis dirender instan, daftar soal dinamis di-stream.
2. Gunakan `next/image` untuk semua gambar (termasuk gambar soal yang diunggah).
3. Lazy-load komponen berat (AI Generator panel, JSON preview editor) dengan `dynamic()` import dan `ssr: false` jika client-only.
4. Pagination/infinite scroll: fetch maksimal 20 item per halaman/batch.
5. Index database (GIN untuk FTS, B-tree untuk foreign key) wajib ada sebelum fitur terkait dianggap selesai.
6. Hindari re-render tidak perlu — gunakan `memo`, `useMemo`, `useCallback` pada komponen list besar.
7. Bundle size: monitor dengan `next build` analyzer; hindari import library besar secara penuh (gunakan tree-shakeable import).

---

## 15. Accessibility Rules

1. Semua elemen interaktif (button, link, input) harus dapat diakses via keyboard (tab order logis, focus visible).
2. Gunakan elemen semantik HTML (`<nav>`, `<main>`, `<button>`, `<form>`) — hindari `<div onClick>` untuk aksi penting.
3. Gambar wajib memiliki `alt` text deskriptif; ikon dekoratif gunakan `aria-hidden="true"`.
4. Form input memiliki `<label>` terasosiasi (via `htmlFor`/`id`) dan pesan error terhubung via `aria-describedby`.
5. Kontras warna teks terhadap background minimal memenuhi WCAG AA (4.5:1 untuk teks normal).
6. Modal/Dialog menggunakan focus trap dan dapat ditutup dengan tombol `Esc`.
7. Status sinkronisasi & toast harus disampaikan juga secara non-visual (aria-live region) untuk pembaca layar.

---

## 16. Security Rules

1. Validasi ulang semua input di server meskipun sudah divalidasi di client.
2. Sanitasi konten HTML hasil AI Generator sebelum disimpan/ditampilkan (gunakan library sanitizer, render sebagai teks/escaped, bukan `dangerouslySetInnerHTML` tanpa sanitasi).
3. Tidak pernah commit API key/secret ke repository — gunakan `.env.local` (gitignored) dan dokumentasikan variabel yang dibutuhkan di `.env.example`.
4. Supabase service role key hanya digunakan di server-side routes yang benar-benar membutuhkan (misal sync batch admin), tidak pernah dikirim ke client.
5. Aktifkan RLS pada semua tabel publik; default policy: read public, write terbatas pada pemilik data (`created_by = auth.uid()`) jika auth diimplementasikan.
6. Validasi tipe & ukuran file upload (JSON, gambar) — batasi ukuran maksimum (misal 5MB) dan tipe MIME yang diizinkan.

---

## 17. Error Handling Rules

1. Gunakan custom error classes (`AppError`, `ValidationError`, `SyncError`, `AIGenerationError`) di `lib/utils/errors.ts` untuk klasifikasi error yang konsisten.
2. Service layer melempar error terklasifikasi; API route menangkap dan memetakan ke response format standar + status code yang sesuai.
3. Komponen UI menangkap error melalui error boundary (Next.js `error.tsx`) untuk level halaman, dan toast untuk error operasi spesifik (submit form, sync gagal).
4. Tidak menampilkan stack trace atau detail teknis internal ke pengguna akhir pada environment production.
5. Semua error sinkronisasi dicatat ke `sync_logs` (lihat PRD.md) untuk audit.

---

## 18. Documentation Rules

1. Setiap modul service/repository memiliki komentar JSDoc singkat menjelaskan tujuan dan parameter penting.
2. README.md proyek mencakup: cara setup environment, menjalankan dev server, menjalankan test, struktur folder ringkas, dan link ke PRD.md/design.md.
3. Setiap Zod schema baru didokumentasikan dengan contoh JSON valid pada komentar di atas definisi schema.
4. Perubahan pada skema database (migration) wajib disertai catatan ringkas di `supabase/migrations/README.md` (jika ada) tentang alasan perubahan.
5. Setiap fitur baru yang mempengaruhi user flow wajib memperbarui bagian relevan di PRD.md (User Flow/Information Architecture) agar dokumen tetap konsisten dengan implementasi.
