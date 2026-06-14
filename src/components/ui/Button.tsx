import React from "react";

type ButtonVariant = "primary" | "accent" | "secondary" | "ghost" | "destructive";
type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  fullWidth?: boolean;
  children: React.ReactNode;
  as?: React.ElementType;
  [key: string]: any;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-blue-600 text-white hover:bg-blue-700 active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-blue-400 focus-visible:ring-offset-2",
  accent:
    "bg-yellow-400 text-slate-900 hover:bg-yellow-500 active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-yellow-400 focus-visible:ring-offset-2",
  secondary:
    "border border-slate-200 bg-white text-slate-900 hover:bg-slate-50 active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-slate-300 focus-visible:ring-offset-2",
  ghost:
    "text-blue-600 hover:bg-blue-50 active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-blue-400 focus-visible:ring-offset-2",
  destructive:
    "bg-red-600 text-white hover:bg-red-700 active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-red-400 focus-visible:ring-offset-2",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "h-8 px-3 text-[13px] gap-1.5",
  md: "h-10 px-5 text-sm gap-2",
  lg: "h-12 px-6 text-[15px] gap-2.5",
};

export function Button({
  variant = "primary",
  size = "md",
  loading = false,
  fullWidth = false,
  disabled,
  className = "",
  children,
  as: Component = "button",
  ...props
}: ButtonProps) {
  const isDisabled = disabled || loading;
  const elementProps = Component === "button" ? { disabled: isDisabled, ...props } : (props as any);

  return (
    <Component
      {...elementProps}
      className={[
        "inline-flex items-center justify-center font-semibold rounded-[10px] transition-all duration-150 outline-none cursor-pointer",
        "disabled:opacity-50 disabled:cursor-not-allowed disabled:scale-100",
        variantClasses[variant],
        sizeClasses[size],
        fullWidth ? "w-full" : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {loading && (
        <svg
          className="animate-spin h-4 w-4 shrink-0"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
          />
        </svg>
      )}
      {children}
    </Component>
  );
}
