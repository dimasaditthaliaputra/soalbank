"use client";

import React from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { CamouflageWrapper } from "@/components/layout/CamouflageWrapper";
import { useCamouflage } from "@/lib/context/CamouflageContext";

export function MainLayoutClient({ children }: { children: React.ReactNode }) {
  const { isCamouflage } = useCamouflage();

  if (isCamouflage) {
    return <CamouflageWrapper>{children}</CamouflageWrapper>;
  }

  return (
    <>
      <Navbar />
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <Footer />
    </>
  );
}
