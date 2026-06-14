import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ToastProvider } from "@/components/ui/Toast";
import { CamouflageProvider } from "@/lib/context/CamouflageContext";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    template: "%s | SoalBank",
    default: "SoalBank — Bank Soal Kolaboratif",
  },
  description:
    "Platform bank soal kolaboratif untuk mahasiswa dan kontributor. Temukan, cari, dan tambahkan soal beserta kunci jawaban. Tersedia offline-first dengan sinkronisasi otomatis.",
  keywords: ["bank soal", "soal ujian", "kolaboratif", "mahasiswa", "AI generator"],
  openGraph: {
    title: "SoalBank — Bank Soal Kolaboratif",
    description:
      "Platform bank soal kolaboratif dengan AI Generator, offline-first, dan full-text search.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={inter.variable}>
      <body className="min-h-screen bg-slate-50 flex flex-col antialiased">
        <CamouflageProvider>
          <ToastProvider>{children}</ToastProvider>
        </CamouflageProvider>
      </body>
    </html>
  );
}

