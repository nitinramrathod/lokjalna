import React from "react";

const tones = {
  brand: "bg-brand text-white",
  "brand-soft": "bg-brand-light text-brand border border-brand/15",
  saffron: "bg-brand-saffron-light text-amber-800 border border-amber-200",
  neutral: "bg-paper-subtle text-ink-secondary border border-rule",
  success: "bg-emerald-50 text-emerald-700 border border-emerald-200",
  warning: "bg-amber-50 text-amber-700 border border-amber-200",
  danger: "bg-red-50 text-red-700 border border-red-200",
};

export default function Badge({ children, tone = "neutral", className = "" }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider ${tones[tone] || tones.neutral} ${className}`}
    >
      {children}
    </span>
  );
}
