"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { CheckCircle, XCircle, AlertTriangle, Info, X } from "lucide-react";

type ToastVariant = "success" | "error" | "warning" | "info";

interface Toast {
  id: string;
  variant: ToastVariant;
  title: string;
  description?: string;
  action?: { label: string; onClick: () => void };
  duration?: number;
}

interface ToastContextValue {
  toast: (options: Omit<Toast, "id">) => void;
  dismiss: (id: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within ToastProvider");
  return ctx;
}

const variantConfig: Record<
  ToastVariant,
  { borderColor: string; icon: React.ReactNode; textColor: string }
> = {
  success: {
    borderColor: "border-l-green-500",
    textColor: "text-green-700",
    icon: <CheckCircle size={18} className="text-green-600 shrink-0" aria-hidden="true" />,
  },
  error: {
    borderColor: "border-l-red-500",
    textColor: "text-red-700",
    icon: <XCircle size={18} className="text-red-600 shrink-0" aria-hidden="true" />,
  },
  warning: {
    borderColor: "border-l-amber-500",
    textColor: "text-amber-700",
    icon: <AlertTriangle size={18} className="text-amber-600 shrink-0" aria-hidden="true" />,
  },
  info: {
    borderColor: "border-l-blue-500",
    textColor: "text-blue-700",
    icon: <Info size={18} className="text-blue-600 shrink-0" aria-hidden="true" />,
  },
};

function ToastItem({ toast, onDismiss }: { toast: Toast; onDismiss: () => void }) {
  const config = variantConfig[toast.variant];
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const duration = toast.duration ?? (toast.variant === "error" ? 8000 : 5000);
    timerRef.current = setTimeout(onDismiss, duration);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [toast.duration, toast.variant, onDismiss]);

  return (
    <div
      role={toast.variant === "error" ? "alert" : "status"}
      aria-live={toast.variant === "error" ? "assertive" : "polite"}
      className={[
        "toast-enter bg-white rounded-2xl shadow-[0_8px_32px_rgba(15,23,42,0.12)] border border-slate-200 border-l-4 p-4 max-w-sm w-full",
        config.borderColor,
      ].join(" ")}
    >
      <div className="flex items-start gap-3">
        {config.icon}
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-slate-900 text-sm">{toast.title}</p>
          {toast.description && (
            <p className="text-slate-600 text-xs mt-0.5">{toast.description}</p>
          )}
          {toast.action && (
            <button
              onClick={() => {
                toast.action?.onClick();
                onDismiss();
              }}
              className={`text-xs font-semibold mt-1.5 underline ${config.textColor}`}
            >
              {toast.action.label}
            </button>
          )}
        </div>
        <button
          onClick={onDismiss}
          aria-label="Tutup notifikasi"
          className="text-slate-400 hover:text-slate-700 transition-colors shrink-0"
        >
          <X size={16} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const toast = useCallback((options: Omit<Toast, "id">) => {
    const id = Math.random().toString(36).slice(2);
    setToasts((prev) => [...prev, { ...options, id }]);
  }, []);

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ toast, dismiss }}>
      {children}
      <div
        className="fixed bottom-4 left-1/2 -translate-x-1/2 md:left-auto md:translate-x-0 md:right-4 z-50 flex flex-col gap-2 pointer-events-none"
        aria-label="Notifikasi"
      >
        {toasts.map((t) => (
          <div key={t.id} className="pointer-events-auto">
            <ToastItem toast={t} onDismiss={() => dismiss(t.id)} />
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
