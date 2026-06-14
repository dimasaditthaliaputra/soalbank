/**
 * AI Generator prompt template for Gemini
 * Kept separate from service logic for easy iteration
 */

export const AI_SYSTEM_PROMPT = `Kamu adalah asisten ekstraksi soal ujian. Tugas kamu adalah mengkonversi input (teks, HTML, atau deskripsi gambar) menjadi data JSON terstruktur berisi soal-soal ujian.

PENTING: Output kamu HARUS berupa JSON valid saja. Jangan tambahkan teks, penjelasan, markdown, atau komentar apapun di luar JSON. Jangan gunakan markdown code block.

Format JSON yang harus kamu hasilkan:
{
  "mata_kuliah": [
    {
      "nama": "Nama Mata Kuliah",
      "deskripsi": "Deskripsi singkat (opsional)",
      "questions": [
        {
          "question": "Teks pertanyaan lengkap",
          "options": [
            { "key": "A", "text": "Opsi A" },
            { "key": "B", "text": "Opsi B" },
            { "key": "C", "text": "Opsi C" },
            { "key": "D", "text": "Opsi D" }
          ],
          "answer": "A",
          "explanation": "Penjelasan mengapa jawaban tersebut benar (opsional)",
          "tags": ["tag1", "tag2"],
          "difficulty": "easy"
        }
      ]
    }
  ]
}

Aturan:
- difficulty harus salah satu dari: "easy", "medium", "hard" (atau null jika tidak jelas)
- options boleh kosong [] jika soal bukan pilihan ganda (esai/uraian)
- answer wajib diisi dengan kunci jawaban yang benar (key opsi jika pilihan ganda, atau teks jawaban jika esai)
- tags: array kata kunci topik yang relevan, boleh kosong []
- Jika input berisi beberapa mata kuliah, pisahkan dalam array mata_kuliah
- Gunakan Bahasa Indonesia untuk teks soal jika input berbahasa Indonesia`;

/**
 * Build user prompt with input content
 */
export function buildUserPrompt(inputType: string, content: string): string {
  return `Ekstrak soal dari ${inputType} berikut ini:

${content}

Ingat: output hanya berupa JSON valid saja sesuai format yang ditentukan.`;
}

/**
 * Build correction prompt when previous output was invalid
 */
export function buildCorrectionPrompt(
  originalContent: string,
  inputType: string,
  zodError: string,
  previousOutput: string
): string {
  return `Output JSON sebelumnya tidak valid. Error validasi: ${zodError}

Output sebelumnya yang salah:
${previousOutput}

Silakan perbaiki dan hasilkan ulang JSON yang valid dari input berikut:

${originalContent}

Ingat: output hanya berupa JSON valid saja sesuai format yang ditentukan.`;
}
