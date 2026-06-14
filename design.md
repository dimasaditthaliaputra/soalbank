# design.md
## Design System & Guidelines — SoalBank

Dokumen ini mendefinisikan sistem desain visual dan interaksi untuk SoalBank. Konsisten dengan PRD.md dan agent.md. Tema: **White, Blue, Yellow** — modern, clean, rounded, responsive, mobile-first.

---

## 1. Design Philosophy

1. **Clarity first** — soal dan kunci jawaban adalah konten utama; UI tidak boleh mengganggu keterbacaan.
2. **Friendly & approachable** — sudut membulat (rounded), warna cerah (kuning sebagai aksen energik, biru sebagai warna kepercayaan/akademik), banyak whitespace.
3. **Mobile-first** — semua keputusan layout dimulai dari viewport mobile, lalu di-scale ke tablet/desktop.
4. **Consistency over novelty** — gunakan token desain (warna, spacing, radius, shadow) secara konsisten; hindari nilai ad-hoc.
5. **Progressive disclosure** — informasi kompleks (form kontribusi, AI generator, status sync) ditampilkan bertahap agar tidak membebani pengguna.
6. **Resilient UI** — setiap state (loading, empty, error, offline) memiliki tampilan yang jelas dan informatif.

---

## 2. Design System Overview

| Aspek | Pendekatan |
|-------|-----------|
| Base framework | Tailwind CSS dengan token kustom (warna, radius, shadow, spacing) |
| Component library | Reusable components di `components/ui/` (Button, Card, Modal, dll) |
| Icon | Lucide Icons (konsisten, line-style, rounded) |
| Font | Sans-serif modern (lihat Typography) |
| Theming | CSS variables untuk warna agar mudah disesuaikan / mendukung future dark mode |

---

## 3. Color Tokens

### Primary Palette

| Token | Hex | Penggunaan |
|-------|-----|-----------|
| `--color-primary-50` | #EFF6FF | Background subtle, hover state ringan |
| `--color-primary-100` | #DBEAFE | Background badge/info |
| `--color-primary-300` | #93C5FD | Border aktif, focus ring sekunder |
| `--color-primary-500` | #3B82F6 | Primary actions, link, active nav |
| `--color-primary-600` | #2563EB | Primary button default |
| `--color-primary-700` | #1D4ED8 | Primary button hover/pressed |

### Accent (Yellow)

| Token | Hex | Penggunaan |
|-------|-----|-----------|
| `--color-accent-50` | #FEFCE8 | Background highlight lembut |
| `--color-accent-300` | #FDE047 | Badge highlight, ikon aksen |
| `--color-accent-400` | #FACC15 | Accent button, tag "Baru" |
| `--color-accent-500` | #EAB308 | Hover accent, ikon penting |

### Neutral (White-based)

| Token | Hex | Penggunaan |
|-------|-----|-----------|
| `--color-base-white` | #FFFFFF | Background utama, card |
| `--color-base-50` | #F8FAFC | Background halaman (off-white) |
| `--color-base-100` | #F1F5F9 | Background sekunder, skeleton |
| `--color-base-200` | #E2E8F0 | Border default |
| `--color-base-400` | #94A3B8 | Placeholder text, icon muted |
| `--color-base-600` | #475569 | Body text sekunder |
| `--color-base-900` | #0F172A | Heading text, body text utama |

### Semantic

| Token | Hex | Penggunaan |
|-------|-----|-----------|
| `--color-success` | #16A34A | Status synced, validasi sukses |
| `--color-warning` | #F59E0B | Status pending, peringatan |
| `--color-error` | #DC2626 | Validasi gagal, sync error |
| `--color-info` | #2563EB | Info umum (sama dengan primary-600) |

---

## 4. Typography

**Font Family**: `Inter` (atau `Plus Jakarta Sans` sebagai alternatif) — sans-serif modern, rounded letterforms, mendukung Bahasa Indonesia dengan baik.

```css
font-family: "Inter", system-ui, -apple-system, sans-serif;
```

| Token | Size (mobile) | Size (desktop) | Weight | Penggunaan |
|-------|---------------|-----------------|--------|-----------|
| `text-display` | 28px / 1.2 | 40px / 1.2 | 700 (bold) | Hero/Landing title |
| `text-h1` | 24px / 1.3 | 32px / 1.3 | 700 | Judul halaman |
| `text-h2` | 20px / 1.35 | 24px / 1.35 | 600 (semibold) | Judul section/card |
| `text-h3` | 18px / 1.4 | 20px / 1.4 | 600 | Sub-judul |
| `text-body` | 14px / 1.6 | 16px / 1.6 | 400 (regular) | Teks utama |
| `text-body-sm` | 13px / 1.5 | 14px / 1.5 | 400 | Caption, metadata |
| `text-label` | 13px / 1.4 | 13px / 1.4 | 500 (medium) | Form label, badge |
| `text-button` | 14px / 1.4 | 15px / 1.4 | 600 | Teks tombol |

---

## 5. Spacing System

Skala berbasis 4px (Tailwind default):

| Token | Value | Penggunaan |
|-------|-------|-----------|
| `space-1` | 4px | Gap ikon-teks kecil |
| `space-2` | 8px | Gap dalam komponen kecil |
| `space-3` | 12px | Padding badge, gap form |
| `space-4` | 16px | Padding card mobile, gap antar elemen |
| `space-6` | 24px | Padding card desktop, gap section kecil |
| `space-8` | 32px | Margin antar section |
| `space-12` | 48px | Margin section besar (desktop) |
| `space-16` | 64px | Spacing hero/landing |

Aturan: padding internal card minimal `space-4` (mobile) / `space-6` (desktop). Gap antar item list minimal `space-3`.

---

## 6. Border Radius

| Token | Value | Penggunaan |
|-------|-------|-----------|
| `radius-sm` | 6px | Badge, tag kecil |
| `radius-md` | 10px | Input, button |
| `radius-lg` | 16px | Card, modal |
| `radius-xl` | 24px | Hero section, illustration container |
| `radius-full` | 9999px | Avatar, pill badge, circular button |

---

## 7. Shadow

| Token | Value | Penggunaan |
|-------|-------|-----------|
| `shadow-xs` | `0 1px 2px rgba(15,23,42,0.04)` | Card default, input |
| `shadow-sm` | `0 2px 8px rgba(15,23,42,0.06)` | Card hover, dropdown |
| `shadow-md` | `0 4px 16px rgba(15,23,42,0.08)` | Modal, popover |
| `shadow-lg` | `0 8px 32px rgba(15,23,42,0.12)` | Dialog besar, toast |
| `shadow-focus` | `0 0 0 3px rgba(59,130,246,0.35)` | Focus ring (primary) |

---

## 8. Grid System & Responsive Breakpoints

### Breakpoints (mengikuti Tailwind default)

| Breakpoint | Min Width | Kolom Grid Konten |
|-----------|-----------|-------------------|
| Mobile (default) | 0px | 1 kolom |
| `sm` | 640px | 2 kolom (card grid) |
| `md` | 768px | 2–3 kolom |
| `lg` | 1024px | 3 kolom, sidebar muncul |
| `xl` | 1280px | 4 kolom (jika relevan), max-width container |

### Container

- Max-width konten: `1280px`, dengan padding horizontal `16px` (mobile) hingga `32px` (desktop).
- Grid soal/mata kuliah: `grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4`.

---

## 9. UI Components

### 9.1 Button

| Variant | Style |
|---------|-------|
| Primary | Background `primary-600`, text white, hover `primary-700`, radius `md`, padding `12px 20px` |
| Accent | Background `accent-400`, text `base-900`, hover `accent-500` — untuk CTA khusus (mis. "Generate dengan AI") |
| Secondary/Outline | Border `base-200`, text `base-900`, background `white`, hover background `base-50` |
| Ghost | Tanpa border/background, text `primary-600`, hover background `primary-50` |
| Destructive | Background `error`, text white (untuk hapus draft, dsb.) |
| Disabled | Opacity 50%, cursor not-allowed |

Ukuran: `sm` (32px height), `md` (40px height, default), `lg` (48px height). Semua menggunakan `radius-md`.

### 9.2 Card

- Background `white`, border `1px solid base-200`, radius `lg`, shadow `shadow-xs`, hover → `shadow-sm` + sedikit elevasi.
- Padding: `space-4` (mobile), `space-6` (desktop).
- Struktur Card Soal: badge mata kuliah (top), judul/snippet pertanyaan, metadata (tags, tanggal), footer (status sync jika milik user).
- Struktur Card Mata Kuliah: ikon/inisial (avatar bulat warna primary/accent bergantian), nama, deskripsi singkat, jumlah soal (badge).

### 9.3 Modal & Dialog

- Overlay: `rgba(15,23,42,0.4)`.
- Container: background white, radius `lg`, shadow `shadow-lg`, max-width `480px` (dialog konfirmasi) / `640px` (form dialog), padding `space-6`.
- Header: judul (`text-h3`) + tombol close (ikon X, ghost button).
- Footer: tombol aksi rata kanan, urutan: Cancel (outline) → Confirm (primary/destructive).
- Mobile: modal full-width dengan margin `16px`, atau bottom-sheet style untuk aksi cepat.
- Wajib focus trap dan dapat ditutup dengan `Esc` / klik overlay (untuk dialog non-destruktif).

### 9.4 Form

- Label: `text-label`, warna `base-600`, margin-bottom `4px`.
- Input/Textarea/Select: border `1px solid base-200`, radius `md`, padding `10px 12px`, background white; focus → border `primary-500` + `shadow-focus`.
- Error state: border `error`, pesan error `text-body-sm` warna `error` di bawah input dengan ikon kecil.
- Helper text: `text-body-sm`, warna `base-400`.
- Grouping: gunakan `space-4` antar field; field terkait (misal opsi jawaban A–D) dikelompokkan dalam card kecil dengan border `base-200`.
- Tombol submit: full-width pada mobile, auto-width align-right pada desktop.

### 9.5 Badge

- Radius `radius-full`, padding `4px 10px`, `text-label`.
- Variant:
  - Default (mata kuliah/tag): background `primary-50`, text `primary-700`.
  - Accent (highlight/"Baru"): background `accent-50`, text `accent-500` border `accent-300`.
  - Success (synced): background `green-50` (#F0FDF4), text `success`.
  - Warning (pending): background `amber-50` (#FFFBEB), text `warning`.
  - Error (sync error/conflict): background `red-50` (#FEF2F2), text `error`.

### 9.6 Search Bar

- Container: radius `radius-full` atau `radius-lg`, border `1px solid base-200`, background white, shadow `shadow-xs`.
- Ikon search (Lucide `Search`) di kiri, padding kiri `40px`.
- Placeholder: `text-base-400`, contoh: "Cari soal, jawaban, atau mata kuliah...".
- Pada focus: border `primary-500` + `shadow-focus`.
- Mobile: full-width di bawah header; Desktop: bagian dari navbar (max-width `480px`).

### 9.7 Navigation (Navbar)

- Height: `64px`, background white, border-bottom `1px solid base-200`, sticky top.
- Konten: logo (kiri), search bar (tengah, desktop only), nav links (Home, Mata Kuliah, Import, AI Generator) + sync status indicator + CTA "Tambah Soal" (kanan).
- Mobile: logo + ikon menu (hamburger) + ikon search; nav links pindah ke drawer/sidebar mobile.

### 9.8 Sidebar

- Digunakan pada halaman Daftar Mata Kuliah / Search Result untuk filter.
- Desktop (`lg+`): sidebar statis lebar `260px`, background `base-50`, border-right `1px solid base-200`.
- Mobile: sidebar menjadi bottom-sheet/drawer yang dipicu tombol "Filter".
- Konten: grup filter (Mata Kuliah, Tags, Difficulty), masing-masing checkbox/list dengan radius `md`.

### 9.9 Empty State

- Ilustrasi sederhana (line-art, warna primary/accent) atau ikon besar (64px) dalam circle background `primary-50`.
- Judul (`text-h3`), deskripsi singkat (`text-body`, `base-600`), CTA (button primary/outline) jika relevan (misal "Tambah Soal Pertama").
- Digunakan untuk: hasil search kosong, mata kuliah belum punya soal, sync queue kosong.

### 9.10 Loading Skeleton

- Background `base-100`, animasi shimmer/pulse halus.
- Bentuk menyesuaikan komponen asli: skeleton card (rounded `radius-lg`, beberapa bar untuk judul/teks), skeleton list item, skeleton text line (`height: 12px`, radius `radius-sm`).
- Gunakan pada: daftar soal saat loading, detail soal saat fetch, hasil search saat query berjalan.

### 9.11 Toast

- Posisi: bottom-center (mobile) / bottom-right (desktop).
- Container: radius `lg`, shadow `shadow-lg`, padding `space-4`, max-width `360px`.
- Variant warna sesuai semantic token (success/warning/error/info) ditampilkan sebagai border-left 4px + ikon.
- Auto-dismiss 4–5 detik untuk info/success; error/warning dapat memiliki tombol aksi (mis. "Retry").
- Aria-live `polite` (info/success) atau `assertive` (error).

### 9.12 Pagination

- Mobile: prioritaskan **infinite scroll** dengan indikator loading di bawah list + tombol "Muat lebih banyak" sebagai fallback.
- Desktop (opsional untuk halaman tertentu seperti hasil search): pagination numerik — tombol bulat radius `full`, active state background `primary-600` text white, inactive `base-600` hover `base-50`.

---

## 10. Icon Guidelines

- Library: **Lucide Icons** — konsisten line-style, stroke width default `1.5–2px`.
- Ukuran standar: `16px` (inline dengan teks kecil), `20px` (default UI), `24px` (header/nav), `32–48px` (empty state/illustration).
- Warna ikon mengikuti konteks teks (inherit `currentColor`) kecuali ikon status (gunakan warna semantic).
- Ikon dekoratif: `aria-hidden="true"`. Ikon fungsional tanpa teks (mis. tombol close): sertakan `aria-label`.

---

## 11. Animation Guidelines

- Durasi standar: `150ms` (hover/focus micro-interaction), `200–250ms` (modal/dialog enter-exit), `300ms` (page transition/drawer).
- Easing: `ease-out` untuk elemen masuk, `ease-in` untuk elemen keluar.
- Hover card: `transform: translateY(-2px)` + transisi shadow, durasi `150ms`.
- Modal/Dialog: fade + scale dari `0.95` ke `1`.
- Skeleton: animasi pulse/shimmer berkelanjutan, durasi `1.5s`, infinite.
- Toast: slide-in dari bawah/kanan + fade, exit fade-out.
- Hormati preferensi `prefers-reduced-motion`: nonaktifkan/transisi minimal jika diaktifkan user.

---

## 12. Interaction States

Setiap elemen interaktif harus mendefinisikan state berikut secara konsisten:

| State | Treatment |
|-------|-----------|
| Default | Sesuai token warna/border dasar komponen |
| Hover | Sedikit perubahan background/border (misal `base-50` atau shade lebih gelap +1 level) |
| Focus | `shadow-focus` (ring biru) + outline visible — wajib untuk keyboard navigation |
| Active/Pressed | Shade lebih gelap dari hover (+1 level), opsional `scale(0.98)` pada button |
| Disabled | Opacity `50%`, cursor `not-allowed`, tanpa hover effect |
| Loading | Spinner kecil menggantikan/menyamping teks tombol, tombol disabled |
| Selected (filter/tab) | Background `primary-50`/`primary-600`, text kontras, border `primary-500` |

---

## 13. Accessibility

1. Kontras minimum WCAG AA: teks normal 4.5:1, teks besar (≥18px bold) 3:1 — semua kombinasi token warna pada bagian 3 telah dipilih untuk memenuhi ini terhadap background `white`/`base-50`.
2. Semua interaksi dapat dilakukan via keyboard; urutan tab logis sesuai urutan visual.
3. Komponen kustom (dropdown, modal, tab, sidebar) mengikuti pola ARIA yang sesuai (`role`, `aria-expanded`, `aria-controls`, dll).
4. Status dinamis (sync indicator, toast, hasil search) menggunakan `aria-live` region.
5. Ukuran target sentuh minimum `44x44px` pada mobile untuk semua elemen interaktif.
6. Form selalu memiliki label yang terlihat (hindari placeholder-only sebagai label).

---

## 14. Layout Rules

1. Setiap halaman memiliki struktur: `Navbar` (sticky) → `Main Content` (max-width container) → `Footer` (untuk Landing/About).
2. Halaman dengan filter (Daftar Mata Kuliah, Search Result) menggunakan layout 2 kolom pada `lg+`: Sidebar filter (kiri, `260px`) + Content grid (kanan, sisa lebar).
3. Halaman Detail Soal: konten utama (pertanyaan, opsi) di atas, kunci jawaban & penjelasan dalam card terpisah dengan visual distinction (misal background `primary-50` atau collapsible "Tampilkan Jawaban").
4. Halaman form (Tambah Soal/Mata Kuliah, AI Generator): layout single-column max-width `640px`, terpusat, dengan langkah/section yang jelas (gunakan card per section jika form panjang).
5. Konsisten gunakan `space-8`/`space-12` sebagai jarak antar section utama di setiap halaman.

---

## 15. Form Guidelines

1. Group form berdasarkan konteks: "Informasi Soal" (pertanyaan, opsi, jawaban), "Detail Tambahan" (penjelasan, tags, difficulty).
2. Validasi real-time (on blur) untuk feedback cepat, validasi penuh on submit.
3. Tombol submit menampilkan loading state ("Menyimpan...") dan disabled selama proses.
4. Setelah submit sukses (tersimpan lokal/masuk queue), tampilkan toast sukses + opsi "Tambah lagi" atau "Lihat soal".
5. Form AI Generator: tampilkan area upload/drag-drop untuk gambar/screenshot, textarea untuk teks/HTML, dan tombol "Generate" yang menampilkan loading state + progress retry jika terjadi.
6. Form Import JSON: drag-drop zone + preview ringkasan (jumlah item valid/invalid) sebelum tombol konfirmasi aktif.

---

## 16. Card Design (Detail)

### Question Card (List)
```
┌──────────────────────────────┐
│ [Badge: Mata Kuliah]  [Sync●] │
│ Pertanyaan (2 baris, truncate)│
│ #tag1 #tag2        12 Jun 2026│
└──────────────────────────────┘
```
- Hover: shadow naik, cursor pointer, judul warna `primary-600` (underline opsional).

### Mata Kuliah Card
```
┌──────────────────────────────┐
│  (●) Nama Mata Kuliah         │
│  Deskripsi singkat...         │
│  [Badge: 24 soal]              │
└──────────────────────────────┘
```
- `(●)` = avatar bulat dengan inisial, warna background bergilir antara `primary-100` dan `accent-100`.

---

## 17. Empty State (Variasi)

| Konteks | Pesan | CTA |
|---------|-------|-----|
| Belum ada soal di mata kuliah | "Belum ada soal untuk mata kuliah ini." | "Tambah Soal Pertama" |
| Hasil search kosong | "Tidak ditemukan hasil untuk '...'." | "Reset Filter" |
| Sync queue kosong | "Semua data sudah tersinkron." | — |
| Belum ada mata kuliah | "Belum ada mata kuliah. Jadilah yang pertama!" | "Tambah Mata Kuliah" |

---

## 18. Skeleton (Variasi)

- **Question List Skeleton**: 4–6 baris card skeleton dengan placeholder badge, 2 baris teks, footer.
- **Detail Soal Skeleton**: blok besar untuk pertanyaan, 4 blok kecil untuk opsi, 1 blok untuk kunci jawaban.
- **Mata Kuliah Grid Skeleton**: grid sesuai breakpoint dengan card skeleton (avatar bulat + 2 baris teks).

---

## 19. Dialog (Variasi Khusus)

- **Conflict Resolution Dialog**: menampilkan perbandingan side-by-side (mobile: stacked) antara versi lokal dan versi server, dengan highlight field yang berbeda (background `accent-50`), tombol "Gunakan Versi Saya" (outline) dan "Gunakan Versi Server" (primary).
- **Confirm Delete/Discard Draft**: dialog kecil, ikon warning (`error`/`warning` color), 2 tombol (Cancel outline, Confirm destructive).
- **AI JSON Preview Dialog/Panel**: menampilkan JSON hasil generate dalam format readable (bukan raw JSON jika memungkinkan — render sebagai preview card soal), dengan tombol "Edit", "Generate Ulang", "Simpan".

---

## 20. Navigation Design (Detail)

### Desktop (`lg+`)
- Navbar horizontal penuh dengan search bar di tengah.
- Sidebar filter persist di halaman list/search.
- Breadcrumb di atas konten untuk halaman dalam (Detail Mata Kuliah → Detail Soal).

### Mobile
- Navbar minimal: logo + ikon search + ikon menu.
- Bottom navigation bar (opsional, untuk akses cepat): Home, Search, Tambah (+), AI Generator, Sync Status — ikon + label kecil, height `56px`, background white, border-top `base-200`.
- Breadcrumb diganti tombol "Kembali" (ikon chevron-left + judul halaman sebelumnya).

---

## 21. Mobile Design

1. Single column layout, padding horizontal `16px`.
2. Card grid → 1 kolom; jarak antar card `space-3`.
3. Filter & sort dipindah ke bottom-sheet/drawer yang dipicu tombol "Filter & Sort" sticky di atas list.
4. Form: input full-width, tombol submit sticky di bottom (dengan shadow ke atas) untuk form panjang.
5. Detail Soal: kunci jawaban default collapsed dengan tombol "Lihat Jawaban" untuk menghindari spoiler tidak sengaja dan menghemat scroll.
6. Touch target minimum `44px`, jarak antar elemen interaktif minimum `8px`.

---

## 22. Desktop Design

1. Container max-width `1280px`, center dengan padding horizontal `32px`.
2. Grid soal/mata kuliah: 3 kolom (`lg`) hingga 4 kolom (`xl`) bila konten mendukung.
3. Sidebar filter persist (260px) untuk halaman list/search.
4. Detail Soal: layout 2 kolom opsional — kolom kiri (70%) konten soal, kolom kanan (30%) metadata/kontributor/related questions.
5. Hover states lebih kaya (elevasi card, underline link) karena tersedia pointer device.
6. Modal/dialog center-screen dengan max-width sesuai konten (480–640px), overlay menutupi seluruh viewport.
