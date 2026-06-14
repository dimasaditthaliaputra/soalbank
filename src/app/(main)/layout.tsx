import type { Metadata } from "next";
import { MainLayoutClient } from "@/components/layout/MainLayoutClient";

export const metadata: Metadata = {
  title: "Beranda",
  description: "Platform bank soal kolaboratif untuk mahasiswa",
};

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <MainLayoutClient>{children}</MainLayoutClient>;
}

