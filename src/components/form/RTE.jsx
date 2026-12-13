"use client";
import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import "react-quill/dist/quill.snow.css";

const ReactQuill = dynamic(() => import("react-quill-new"), {
  ssr: false,
  loading: () => (
    <div className="h-60 animate-pulse rounded-lg border border-rule bg-paper-subtle p-4 text-sm text-ink-muted">
      Loading rich text editor...
    </div>
  ),
});

export default function RTEInput({
  value = "",
  onChange,
  placeholder,
  name,
  error,
  label,
}) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <div>
      {label && (
        <label
          htmlFor={`${name}_id`}
          className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-secondary"
        >
          {label}
        </label>
      )}
      {mounted ? (
        <div className="overflow-hidden rounded-lg border border-rule bg-paper-card [&_.ql-container]:min-h-[240px] [&_.ql-container]:border-0 [&_.ql-container]:text-base [&_.ql-toolbar]:border-x-0 [&_.ql-toolbar]:border-t-0 [&_.ql-toolbar]:border-b-rule [&_.ql-toolbar]:bg-paper-subtle">
          <ReactQuill
            id={`${name}_id`}
            placeholder={placeholder}
            theme="snow"
            value={value}
            name={name}
            onChange={(val) => onChange(val, name)}
          />
        </div>
      ) : (
        <div className="h-60 animate-pulse rounded-lg border border-rule bg-paper-subtle" />
      )}
      {error && <p className="mt-1 text-xs font-medium text-red-600">{error}</p>}
    </div>
  );
}
