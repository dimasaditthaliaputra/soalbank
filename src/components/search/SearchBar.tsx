"use client";

import React, { useRef } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { ROUTES } from "@/lib/constants";

interface SearchBarProps {
  defaultValue?: string;
  onSearch?: (query: string) => void;
  placeholder?: string;
  autoFocus?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const sizeClasses = {
  sm: "h-10 text-sm pl-10 pr-4",
  md: "h-12 text-base pl-11 pr-4",
  lg: "h-14 text-lg pl-12 pr-5",
};

const iconSizes = { sm: 16, md: 18, lg: 20 };

export function SearchBar({
  defaultValue = "",
  onSearch,
  placeholder = "Cari soal, jawaban, atau mata kuliah...",
  autoFocus = false,
  size = "md",
  className = "",
}: SearchBarProps) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const query = inputRef.current?.value.trim() ?? "";
    if (onSearch) {
      onSearch(query);
    } else if (query) {
      router.push(`${ROUTES.search}?q=${encodeURIComponent(query)}`);
    }
  };

  return (
    <form onSubmit={handleSubmit} role="search" className={`relative ${className}`}>
      <label htmlFor="search-input" className="sr-only">
        {placeholder}
      </label>
      <div className="relative">
        <Search
          size={iconSizes[size]}
          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
          aria-hidden="true"
        />
        <input
          ref={inputRef}
          id="search-input"
          type="search"
          name="q"
          defaultValue={defaultValue}
          placeholder={placeholder}
          autoFocus={autoFocus}
          className={[
            "w-full rounded-full border border-slate-200 bg-white text-slate-900 outline-none",
            "placeholder:text-slate-400 transition-all",
            "focus:border-blue-500 focus:shadow-[0_0_0_3px_rgba(59,130,246,0.35)]",
            "shadow-[0_1px_2px_rgba(15,23,42,0.04)]",
            sizeClasses[size],
          ].join(" ")}
        />
      </div>
    </form>
  );
}
