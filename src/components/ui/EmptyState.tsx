"use client";

import React from "react";
import Link from "next/link";
import { Button } from "./Button";

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: {
    label: string;
    onClick?: () => void;
    href?: string;
    variant?: "primary" | "secondary";
  };
  className?: string;
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  className = "",
}: EmptyStateProps) {
  return (
    <div
      className={`flex flex-col items-center justify-center text-center py-16 px-4 ${className}`}
      role="status"
      aria-live="polite"
    >
      {icon && (
        <div className="w-16 h-16 rounded-full bg-blue-50 flex items-center justify-center mb-4 text-blue-500">
          {icon}
        </div>
      )}
      <h3 className="text-xl font-semibold text-slate-900 mb-2">{title}</h3>
      {description && (
        <p className="text-slate-600 text-sm max-w-xs mb-6">{description}</p>
      )}
      {action && (
        action.href ? (
          <Button as={Link} href={action.href} variant={action.variant ?? "primary"}>
            {action.label}
          </Button>
        ) : (
          <Button variant={action.variant ?? "primary"} onClick={action.onClick}>
            {action.label}
          </Button>
        )
      )}
    </div>
  );
}
