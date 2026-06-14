import React from "react";

interface CardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
  padding?: "sm" | "md" | "lg";
  onClick?: () => void;
}

const paddingClasses = {
  sm: "p-4",
  md: "p-4 md:p-6",
  lg: "p-6 md:p-8",
};

export function Card({ children, className = "", hover = false, padding = "md", onClick }: CardProps) {
  const Tag = onClick ? "button" : "div";
  return (
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    <Tag
      onClick={onClick as any}
      className={[
        "bg-white rounded-2xl border border-slate-200 shadow-[0_1px_2px_rgba(15,23,42,0.04)]",
        paddingClasses[padding],
        hover ? "card-hover cursor-pointer text-left w-full" : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {children}
    </Tag>
  );
}

interface CardHeaderProps {
  children: React.ReactNode;
  className?: string;
}

export function CardHeader({ children, className = "" }: CardHeaderProps) {
  return (
    <div className={`mb-4 ${className}`}>{children}</div>
  );
}

export function CardBody({ children, className = "" }: CardHeaderProps) {
  return <div className={className}>{children}</div>;
}

export function CardFooter({ children, className = "" }: CardHeaderProps) {
  return (
    <div className={`mt-4 pt-4 border-t border-slate-100 ${className}`}>{children}</div>
  );
}
