"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

interface CamouflageContextType {
  isCamouflage: boolean;
  setIsCamouflage: (val: boolean) => void;
  toggleCamouflage: () => void;
}

const CamouflageContext = createContext<CamouflageContextType | undefined>(undefined);

export function CamouflageProvider({ children }: { children: React.ReactNode }) {
  const [isCamouflage, setIsCamouflage] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem("camouflage_enabled");
    if (stored === "true") {
      setIsCamouflage(true);
    }
  }, []);

  const toggleCamouflage = () => {
    setIsCamouflage((prev) => {
      const newVal = !prev;
      localStorage.setItem("camouflage_enabled", String(newVal));
      return newVal;
    });
  };

  useEffect(() => {
    let lastEsc = 0;
    const handleKeyDown = (e: KeyboardEvent) => {
      // Toggle with Backquote (`) key, Backslash (\) key, or double press Escape
      if (e.key === "`" || e.key === "~" || e.key === "\\") {
        e.preventDefault();
        toggleCamouflage();
      }
      if (e.key === "Escape") {
        const now = Date.now();
        if (now - lastEsc < 500) {
          e.preventDefault();
          toggleCamouflage();
        }
        lastEsc = now;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <CamouflageContext.Provider value={{ isCamouflage, setIsCamouflage, toggleCamouflage }}>
      {children}
    </CamouflageContext.Provider>
  );
}

export function useCamouflage() {
  const context = useContext(CamouflageContext);
  if (context === undefined) {
    throw new Error("useCamouflage must be used within a CamouflageProvider");
  }
  return context;
}
