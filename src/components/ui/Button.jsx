import React from "react";
import { Loader2 } from "lucide-react";

const variants = {
  primary:
    "bg-brand text-white hover:bg-brand-hover focus-visible:ring-brand/40 shadow-sm",
  dark:
    "bg-ink text-white hover:bg-ink-secondary focus-visible:ring-ink/30 shadow-sm",
  secondary:
    "bg-paper-subtle text-ink hover:bg-rule/60 focus-visible:ring-ink/20 border border-rule",
  outline:
    "bg-transparent text-ink border border-rule hover:border-ink/40 hover:bg-paper-subtle focus-visible:ring-ink/20",
  ghost:
    "bg-transparent text-ink-secondary hover:bg-paper-subtle hover:text-ink focus-visible:ring-ink/20",
  danger:
    "bg-red-600 text-white hover:bg-red-700 focus-visible:ring-red-500/40 shadow-sm",
};

const sizes = {
  sm: "h-9 px-3 text-xs gap-1.5",
  md: "h-10 px-4 text-sm gap-2",
  lg: "h-11 px-6 text-base gap-2",
};

export default function Button({
  children,
  variant = "primary",
  size = "md",
  loading = false,
  disabled = false,
  className = "",
  type = "button",
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center rounded-md font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-55 ${variants[variant] || variants.primary} ${sizes[size] || sizes.md} ${className}`}
      {...props}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  );
}
