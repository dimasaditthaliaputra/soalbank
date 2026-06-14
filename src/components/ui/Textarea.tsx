import React from "react";

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: React.ReactNode;
  error?: string;
  helperText?: string;
  required?: boolean;
  id: string;
}

export function Textarea({ label, error, helperText, required, className = "", id, ...props }: TextareaProps) {
  const errorId = `${id}-error`;
  const helperId = `${id}-helper`;
  const describedBy = [error ? errorId : null, helperText ? helperId : null]
    .filter(Boolean)
    .join(" ") || undefined;

  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={id} className="block text-[13px] font-medium text-slate-600">
          {label}
          {required && <span className="text-red-500 ml-1" aria-hidden="true">*</span>}
        </label>
      )}
      <textarea
        {...props}
        id={id}
        aria-required={required}
        aria-describedby={describedBy}
        aria-invalid={!!error}
        className={[
          "w-full border rounded-[10px] px-3 py-2.5 text-sm text-slate-900 bg-white outline-none transition-all resize-y min-h-[100px]",
          "placeholder:text-slate-400",
          error
            ? "border-red-500 focus:border-red-500 focus:shadow-[0_0_0_3px_rgba(220,38,38,0.2)]"
            : "border-slate-200 focus:border-blue-500 focus:shadow-[0_0_0_3px_rgba(59,130,246,0.35)]",
          props.disabled ? "opacity-50 cursor-not-allowed" : "",
          className,
        ]
          .filter(Boolean)
          .join(" ")}
      />
      {error && (
        <p id={errorId} className="text-xs text-red-600 flex items-center gap-1">
          <span aria-hidden="true">⚠</span> {error}
        </p>
      )}
      {helperText && !error && (
        <p id={helperId} className="text-xs text-slate-400">{helperText}</p>
      )}
    </div>
  );
}
