# Product Requirements Document (PRD)
## Bank Soal Kolaboratif — "SoalBank"

**Versi**: 1.0
**Status**: Draft for Development
**Tech Stack**: Next.js 16 (App Router), TypeScript, Tailwind CSS, Supabase, Offline-First Architecture

---

## 1. Product Vision

SoalBank adalah platform bank soal kolaboratif berbasis web yang memungkinkan pengguna (mahasiswa, dosen, atau peserta belajar mandiri) untuk menjelajahi, mencari, dan berkontribusi soal beserta kunci jawaban dan pembahasan, terorganisir per mata kuliah. Aplikasi dibangun dengan arsitektur offline-first sehingga pengguna tetap dapat mengakses dan menambahkan soal tanpa koneksi internet, dengan sinkronisasi otomatis ke Supabase saat online. Dilengkapi AI JSON Generator berbasis Google Gemini untuk mempermudah konversi materi mentah (gambar, screenshot, HTML, teks) menjadi data soal terstruktur.

---

## 2. Goals

1. Menyediakan repository soal yang dapat diakses, dicari, dan difilter dengan cepat meski volume data besar.
2. Memungkinkan kontribusi soal baru secara kolaboratif dengan validasi data yang konsisten.
3. Mendukung pengalaman offline penuh: browsing, kontribusi, dan draft tersimpan lokal.
4. Menyinkronkan data lokal ke Supabase secara otomatis dan andal (queue, retry, conflict resolution).
5. Mempermudah pembuatan soal baru lewat AI generator (Gemini) dari berbagai jenis input.
6. Menyediakan pencarian full-text yang cepat menggunakan PostgreSQL Full Text Search + GIN Index.
7. Menghadirkan UI/UX modern, bersih, rounded, mobile-first dengan tema White, Blue, Yellow.
8. Membangun fondasi arsitektur yang scalable, maintainable, dan siap dikembangkan menjadi PWA.

---

## 3. Non-Goals

1. Tidak menyediakan sistem otentikasi multi-role yang kompleks (admin/moderator approval workflow) pada versi awal — kontribusi langsung tervalidasi otomatis (moderasi manual masuk roadmap berikutnya).
2. Tidak menyediakan fitur ujian/timer/simulasi CBT pada versi awal.
3. Tidak menyediakan sistem ranking/gamifikasi kontributor pada versi awal.
4. Tidak mendukung upload file selain JSON, gambar (untuk AI generator), dan format teks/HTML.
5. Tidak menyediakan native mobile app (hanya PWA-ready web app).
6. Tidak menangani billing/monetisasi.

---

## 4. User Persona

### Persona 1 — Mahasiswa Pencari Referensi ("Rani")
- Mahasiswa semester 3, mencari soal-soal latihan untuk mata kuliah tertentu menjelang ujian.
- Sering berada di area dengan koneksi internet tidak stabil.
- Kebutuhan: pencarian cepat, akses offline ke soal yang pernah dibuka, kunci jawaban jelas.

### Persona 2 — Kontributor Aktif ("Bagus")
- Mahasiswa tingkat akhir/asisten dosen yang sering mengoleksi soal dari berbagai sumber (foto soal ujian, screenshot LMS).
- Kebutuhan: cara cepat mengubah foto/screenshot soal menjadi data terstruktur, upload massal via JSON, kontribusi mata kuliah baru.

### Persona 3 — Pengelola Konten ("Admin/Dosen")
- Memantau kualitas data, memastikan format JSON konsisten, menambahkan mata kuliah resmi.
- Kebutuhan: validasi data ketat, kemudahan import/export, visibilitas status sinkronisasi.

---

## 5. User Stories

| ID | Sebagai | Saya ingin | Sehingga |
|----|---------|-----------|----------|
| US-01 | Pengguna | melihat daftar mata kuliah | saya bisa memilih topik yang ingin dipelajari |
| US-02 | Pengguna | mencari soal berdasarkan kata kunci | saya cepat menemukan soal relevan |
| US-03 | Pengguna | memfilter & mengurutkan soal | saya dapat fokus pada soal yang sesuai kebutuhan |
| US-04 | Pengguna | melihat detail soal beserta kunci jawaban dan pembahasan | saya memahami jawaban yang benar |
| US-05 | Kontributor | menambahkan soal baru ke mata kuliah yang ada | bank soal semakin lengkap |
| US-06 | Kontributor | membuat mata kuliah baru beserta soal pertama | topik baru dapat tercakup |
| US-07 | Kontributor | mengunggah file JSON sesuai format | saya dapat menambah banyak soal sekaligus |
| US-08 | Kontributor | mengonversi gambar/screenshot/HTML/teks soal menjadi JSON via AI | saya tidak perlu mengetik ulang manual |
| US-09 | Kontributor | melihat preview hasil JSON dari AI sebelum disimpan | saya dapat memeriksa & memperbaiki sebelum submit |
| US-10 | Pengguna | tetap dapat browsing dan menambah soal saat offline | aktivitas saya tidak terganggu koneksi |
| US-11 | Pengguna | melihat status sinkronisasi data saya | saya tahu kapan data sudah tersimpan di server |
| US-12 | Pengguna | mengakses aplikasi dengan nyaman di mobile | saya dapat belajar di mana saja |

---

## 6. Functional Requirements

### FR-1 Browse Question Bank
- FR-1.1 Sistem menampilkan daftar mata kuliah (nama, deskripsi, jumlah soal).
- FR-1.2 Sistem menampilkan daftar soal per mata kuliah dengan pagination/infinite scroll.
- FR-1.3 Sistem menyediakan pencarian soal (pertanyaan, jawaban, kata kunci, mata kuliah).
- FR-1.4 Sistem menyediakan filter (mata kuliah, tag, tingkat kesulitan, sumber kontributor).
- FR-1.5 Sistem menyediakan sorting (terbaru, terlama, alfabetis, paling banyak dilihat).
- FR-1.6 Sistem menampilkan detail soal: pertanyaan, opsi jawaban, kunci jawaban, penjelasan, tags.

### FR-2 Contribution System
- FR-2.1 Sistem menyediakan form tambah soal ke mata kuliah yang sudah ada.
- FR-2.2 Sistem menyediakan form membuat mata kuliah baru beserta minimal satu soal.
- FR-2.3 Sistem memvalidasi data soal (skema, tipe data, required fields) sebelum disimpan — menggunakan Zod.
- FR-2.4 Sistem menyimpan kontribusi ke local storage terlebih dahulu (offline-first) lalu masuk queue sinkronisasi.

### FR-3 JSON Import
- FR-3.1 Sistem menyediakan halaman upload file JSON.
- FR-3.2 Sistem memvalidasi struktur JSON terhadap skema yang ditentukan.
- FR-3.3 Sistem menampilkan ringkasan hasil parsing (jumlah mata kuliah/soal valid & invalid) sebelum disimpan.
- FR-3.4 Sistem menampilkan error detail per baris/objek jika validasi gagal.

### FR-4 AI JSON Generator (Gemini)
- FR-4.1 Sistem menyediakan konfigurasi API Key Gemini (disimpan secara aman di sisi client/local, tidak di-commit ke repo).
- FR-4.2 Sistem menerima input: gambar soal, screenshot, HTML, teks mentah.
- FR-4.3 Sistem mengirim prompt terstruktur ke Gemini API untuk menghasilkan JSON sesuai skema aplikasi.
- FR-4.4 Sistem memvalidasi JSON hasil generate; jika tidak valid, melakukan retry otomatis (maks. N kali) dengan prompt koreksi.
- FR-4.5 Sistem menampilkan preview hasil JSON (editable) sebelum disimpan ke local storage/queue sync.

### FR-5 Offline-First Storage & Sync
- FR-5.1 Semua data utama disimpan di Local JSON Storage (IndexedDB/local file abstraction) sebagai source of truth lokal.
- FR-5.2 Sistem memiliki sync queue untuk operasi create/update yang dilakukan saat offline.
- FR-5.3 Saat online, sistem otomatis memproses sync queue ke Supabase.
- FR-5.4 Sistem mendeteksi dan menangani konflik data (conflict resolution) menggunakan strategi last-write-wins dengan timestamp + opsi manual merge untuk kasus tertentu.
- FR-5.5 Sistem menampilkan indikator status sinkronisasi (synced, pending, syncing, error) secara global dan per-item.
- FR-5.6 Sistem melakukan retry otomatis dengan exponential backoff jika sinkronisasi gagal.

### FR-6 Search
- FR-6.1 Sistem mengimplementasikan PostgreSQL Full Text Search dengan GIN Index pada kolom pertanyaan, jawaban, tags, dan nama mata kuliah.
- FR-6.2 Pencarian lokal (offline) menggunakan indexing sederhana di sisi client (misalnya pencocokan substring/Map index) sebagai fallback.
- FR-6.3 Hasil pencarian menampilkan ranking relevansi.

---

## 7. Non-Functional Requirements

| Kategori | Requirement |
|----------|-------------|
| Performance | Time-to-Interactive < 2.5s pada koneksi 3G untuk halaman utama; pencarian server < 300ms untuk dataset hingga 100rb soal |
| Scalability | Struktur database & API mendukung pertumbuhan data dan mata kuliah tanpa perubahan skema besar |
| Availability | Aplikasi dapat digunakan penuh secara offline untuk fitur browse & kontribusi draft |
| Security | Validasi input di client & server, sanitasi HTML, rate limiting endpoint kontribusi & AI generator |
| Maintainability | Struktur folder modular, repository/service pattern, business logic terpisah dari UI |
| Accessibility | WCAG 2.1 AA — kontras warna, keyboard navigation, ARIA labels |
| Compatibility | Responsive mobile-first, mendukung browser modern (Chrome, Safari, Firefox, Edge terbaru) |
| Observability | Logging error sinkronisasi & AI generator, status dashboard sederhana |
| PWA-Readiness | Struktur mendukung penambahan service worker & manifest tanpa refactor besar |

---

## 8. User Flow

### 8.1 Browse Flow
```
Landing Page → Home → Daftar Mata Kuliah → Detail Mata Kuliah
   → Daftar Soal (search/filter/sort) → Detail Soal → Kunci Jawaban
```

### 8.2 Contribution Flow (Soal ke Mata Kuliah Existing)
```
Home/Detail Mata Kuliah → Tambah Soal → Isi Form (Zod validation)
   → Simpan ke Local Storage → Masuk Sync Queue → Sinkron ke Supabase (saat online)
```

### 8.3 Contribution Flow (Mata Kuliah Baru)
```
Daftar Mata Kuliah → Tambah Mata Kuliah → Isi Detail Mata Kuliah + Soal Pertama
   → Validasi → Simpan Local → Sync Queue → Supabase
```

### 8.4 JSON Import Flow
```
Import JSON → Upload File → Validasi Skema → Preview Ringkasan
   → Konfirmasi Simpan → Local Storage → Sync Queue → Supabase
```

### 8.5 AI Generator Flow
```
AI Generator → Pilih Tipe Input (gambar/screenshot/HTML/teks) → Konfigurasi API Key (jika belum)
   → Kirim ke Gemini API → Validasi JSON Output
   → [Jika invalid: Retry otomatis dengan prompt koreksi]
   → Preview JSON (editable) → Konfirmasi Simpan → Local Storage → Sync Queue → Supabase
```

### 8.6 Search Flow
```
Search Bar (Home/Navbar) → Input Query → [Online: Supabase FTS] / [Offline: Local Index]
   → Search Result Page (filter & sort) → Detail Soal
```

---

## 9. Information Architecture

```
/                         → Landing Page
/home                      → Home (ringkasan, mata kuliah populer, search bar)
/mata-kuliah               → Daftar Mata Kuliah
/mata-kuliah/[slug]        → Detail Mata Kuliah (daftar soal)
/mata-kuliah/[slug]/soal/[id] → Detail Soal & Kunci Jawaban
/kontribusi/soal           → Tambah Soal (ke mata kuliah existing)
/kontribusi/mata-kuliah    → Tambah Mata Kuliah Baru
/import                     → Import JSON
/ai-generator               → AI JSON Generator
/search                     → Search Result
/about                       → About
```

---

## 10. Database Design (Supabase / PostgreSQL)

### Tabel `mata_kuliah`
| Kolom | Tipe | Keterangan |
|-------|------|-----------|
| id | uuid (PK) | default `gen_random_uuid()` |
| slug | text (unique) | identifier URL-friendly |
| nama | text | nama mata kuliah |
| deskripsi | text | deskripsi singkat |
| created_by | uuid (FK → users) | kontributor |
| created_at | timestamptz | default now() |
| updated_at | timestamptz | auto-update via trigger |

### Tabel `questions`
| Kolom | Tipe | Keterangan |
|-------|------|-----------|
| id | uuid (PK) | default `gen_random_uuid()` |
| mata_kuliah_id | uuid (FK → mata_kuliah.id) | relasi mata kuliah |
| question | text | teks pertanyaan |
| options | jsonb | array opsi jawaban (untuk pilihan ganda) |
| answer | text | kunci jawaban |
| explanation | text | penjelasan/pembahasan |
| tags | text[] | kata kunci/topik |
| difficulty | text | enum: 'easy' \| 'medium' \| 'hard' (nullable) |
| created_by | uuid (FK → users) | kontributor |
| search_vector | tsvector | generated column untuk FTS |
| sync_status | text | 'synced' \| 'pending' \| 'conflict' |
| created_at | timestamptz | default now() |
| updated_at | timestamptz | auto-update via trigger |

### Index
```sql
CREATE INDEX idx_questions_search ON questions USING GIN (search_vector);
CREATE INDEX idx_questions_mata_kuliah ON questions (mata_kuliah_id);
CREATE INDEX idx_mata_kuliah_slug ON mata_kuliah (slug);
```

### Generated Column untuk Search Vector
```sql
ALTER TABLE questions ADD COLUMN search_vector tsvector
GENERATED ALWAYS AS (
  to_tsvector('indonesian', coalesce(question, '') || ' ' ||
    coalesce(answer, '') || ' ' ||
    coalesce(explanation, '') || ' ' ||
    coalesce(array_to_string(tags, ' '), ''))
) STORED;
```

### Tabel `sync_logs` (opsional, untuk audit)
| Kolom | Tipe | Keterangan |
|-------|------|-----------|
| id | uuid (PK) | |
| entity_type | text | 'mata_kuliah' \| 'question' |
| entity_id | uuid | id entitas terkait |
| operation | text | 'create' \| 'update' |
| status | text | 'success' \| 'failed' \| 'conflict' |
| error_message | text | nullable |
| created_at | timestamptz | |

---

## 11. API Design

Base path: `/api`

| Endpoint | Method | Deskripsi |
|----------|--------|-----------|
| `/api/mata-kuliah` | GET | List mata kuliah (pagination) |
| `/api/mata-kuliah` | POST | Buat mata kuliah baru + soal pertama |
| `/api/mata-kuliah/[slug]` | GET | Detail mata kuliah + daftar soal |
| `/api/questions` | GET | List soal (filter, sort, pagination) |
| `/api/questions` | POST | Tambah soal baru |
| `/api/questions/[id]` | GET | Detail soal |
| `/api/search` | GET | Full text search (`?q=`, `?mata_kuliah=`, `?tags=`) |
| `/api/import` | POST | Import JSON (validasi & simpan batch) |
| `/api/ai-generate` | POST | Kirim input ke Gemini, kembalikan JSON soal |
| `/api/sync` | POST | Endpoint sinkronisasi batch dari client |

Semua endpoint POST menggunakan validasi Zod schema dan mengembalikan format respons konsisten:
```json
{ "success": true, "data": {}, "error": null }
```
atau
```json
{ "success": false, "data": null, "error": { "code": "VALIDATION_ERROR", "message": "...", "details": [] } }
```

---

## 12. Security

1. Validasi input di sisi client (Zod + React Hook Form) dan server (Zod ulang di API route) — never trust client.
2. Sanitasi konten HTML yang diunggah AI Generator (mencegah XSS) sebelum disimpan/ditampilkan.
3. Rate limiting pada endpoint `/api/ai-generate`, `/api/import`, dan `/api/questions` (POST) untuk mencegah spam/abuse.
4. Supabase Row Level Security (RLS) aktif: pengguna hanya dapat mengubah/menghapus kontribusi miliknya; read bersifat publik.
5. API Key Gemini disimpan di environment variable server-side (tidak diekspos ke client) — jika user memasukkan API key sendiri, disimpan terenkripsi di local storage, tidak dikirim ke server lain selain Gemini.
6. CORS dikonfigurasi ketat pada API routes.
7. Logging error tidak menyertakan data sensitif (API key, token).

---

## 13. Validation

- Seluruh skema data (mata kuliah, soal, payload import, output AI) didefinisikan dengan Zod schema yang dapat digunakan ulang antara client & server.
- Skema soal mewajibkan: `question` (non-empty string), `answer` (non-empty), `options` (array minimal 2 jika pilihan ganda), `mata_kuliah_id`/`mata_kuliah` (valid reference atau objek baru).
- Validasi JSON import: cek struktur root (`mata_kuliah[]`), tiap item soal harus lolos skema; item invalid dilaporkan dengan index & alasan, tidak menggagalkan seluruh batch (partial import dengan opsi skip/abort).
- Validasi output AI Generator: parse JSON, validasi terhadap skema yang sama dengan import; jika gagal, retry dengan prompt yang menyertakan pesan error spesifik (maks 3 kali).

---

## 14. Offline-First Strategy

1. **Local-first writes**: Semua operasi create/update (kontribusi soal, mata kuliah, hasil AI generator, hasil import) ditulis ke Local JSON Storage (IndexedDB) terlebih dahulu — UI langsung mencerminkan perubahan (optimistic update).
2. **Read strategy**: Saat online, data dari Supabase digunakan sebagai sumber utama untuk browsing, dengan caching lokal (stale-while-revalidate). Saat offline, data dari Local JSON Storage digunakan.
3. **Versioning**: Setiap record memiliki `updated_at` dan `local_version` untuk mendukung conflict resolution.
4. **Background sync**: Service worker (PWA-ready) atau background interval memproses sync queue ketika status online terdeteksi (`navigator.onLine` + event listener).

---

## 15. Sync Strategy

1. **Queue**: Setiap operasi create/update offline dicatat sebagai entry di sync queue lokal (operation type, payload, timestamp, retry count).
2. **Trigger**: Sinkronisasi dipicu oleh (a) event `online`, (b) interval berkala saat aplikasi aktif, (c) aksi manual "Sync Now".
3. **Conflict Resolution**:
   - Default: last-write-wins berdasarkan `updated_at` server vs lokal.
   - Jika konflik terdeteksi pada field penting (misal `answer` berbeda), data lokal disimpan sebagai `sync_status: conflict` dan ditampilkan ke pengguna untuk pilih versi mana yang dipertahankan.
4. **Retry**: Exponential backoff (misal 1s, 5s, 30s, 2m, maks 5 percobaan), setelah itu status menjadi `error` dan dapat di-retry manual.
5. **Status Indicator**: Komponen global menampilkan jumlah item pending/syncing/error; tiap item kontribusi menampilkan badge status.

---

## 16. Error Handling

| Kategori | Strategi |
|----------|----------|
| Network error | Tampilkan toast non-blocking, simpan operasi ke sync queue, retry otomatis |
| Validasi gagal (form) | Tampilkan inline error per field via React Hook Form + Zod resolver |
| Validasi gagal (import/AI) | Tampilkan ringkasan error per item, opsi lanjut/abort |
| Gemini API error/timeout | Retry otomatis (maks 3x) dengan backoff; jika tetap gagal, tampilkan pesan dan opsi input manual |
| Supabase error (5xx) | Catat ke `sync_logs`, status item → `error`, retry sesuai strategi sync |
| Konflik data | Tampilkan dialog resolusi konflik dengan perbandingan versi lokal vs server |
| Not found (404) | Halaman/empty state khusus dengan CTA kembali ke Home/Daftar Mata Kuliah |

---

## 17. Future Improvements

1. Sistem moderasi/approval kontribusi sebelum tampil publik.
2. Role-based access (admin, moderator, kontributor, viewer).
3. Mode latihan/kuis interaktif dengan skor.
4. Statistik kontribusi & leaderboard kontributor.
5. Dukungan multi-bahasa.
6. Export soal ke format PDF/DOCX.
7. Integrasi dengan LMS (impor langsung dari platform kampus).
8. Implementasi penuh PWA (offline asset caching, push notification).
9. Versi soal/riwayat edit (revision history).

---

## 18. Development Roadmap

| Fase | Fokus | Output |
|------|-------|--------|
| Fase 1 | Setup project, design system, struktur folder, Supabase schema | Skeleton app, DB siap |
| Fase 2 | Browse Question Bank (list, detail, search, filter, pagination) | Fitur baca lengkap |
| Fase 3 | Contribution System (tambah soal & mata kuliah) + validasi Zod | Fitur tulis dasar |
| Fase 4 | Offline-first storage + sync queue + conflict resolution | Mode offline berfungsi |
| Fase 5 | JSON Import + validasi batch | Import data massal |
| Fase 6 | AI JSON Generator (Gemini integration, retry, preview) | Fitur AI generator |
| Fase 7 | Full Text Search dengan GIN Index (server) + local fallback search | Pencarian cepat |
| Fase 8 | Polish UI/UX, accessibility, responsive, empty states, skeleton | Production-ready UI |
| Fase 9 | PWA readiness, performance tuning (PPR, caching) | Optimisasi & PWA |
| Fase 10 | QA, testing, deployment | Rilis produksi |

---

## 19. Acceptance Criteria

1. Pengguna dapat melihat daftar mata kuliah dan detail soal tanpa login.
2. Pencarian mengembalikan hasil relevan dalam < 300ms untuk dataset uji ≥ 10.000 soal (server-side FTS).
3. Form tambah soal/mata kuliah menolak submit jika data tidak valid dan menampilkan pesan error yang jelas.
4. Saat offline, pengguna dapat membuka soal yang sudah pernah diakses dan menambah kontribusi baru; kontribusi tersimpan lokal.
5. Saat koneksi kembali online, item dalam sync queue otomatis terkirim ke Supabase dan status berubah menjadi "synced".
6. Import JSON yang sebagian invalid menampilkan ringkasan item valid/invalid dan memungkinkan import parsial.
7. AI Generator dapat menghasilkan JSON valid dari minimal satu jenis input (teks) dan melakukan retry otomatis jika output tidak sesuai skema.
8. Seluruh halaman responsif dan dapat digunakan dengan baik pada viewport mobile (360px) hingga desktop (1440px+).
9. Tema warna White/Blue/Yellow konsisten di seluruh komponen sesuai design.md.
10. Tidak ada error console kritikal pada build production.
