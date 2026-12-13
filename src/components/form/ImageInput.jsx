"use client";
import React, { useState } from "react";
import { ImagePlus } from "lucide-react";

export default function ImageInput({
  error,
  name,
  label,
  placeholder,
  innerRef,
  src,
  onChange,
}) {
  const [preview, setPreview] = useState(null);
  const displaySrc = preview || src;

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setPreview(URL.createObjectURL(file));
    }
    if (onChange) onChange(e);
  };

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
      <div className="space-y-2.5">
        <label
          htmlFor={`${name}_id`}
          className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-dashed border-rule bg-paper px-3.5 py-2.5 text-sm text-ink-secondary transition-colors hover:border-brand hover:bg-paper-card"
        >
          <ImagePlus className="h-4 w-4 shrink-0 text-brand" aria-hidden="true" />
          <span className="truncate">{placeholder || "Choose image file"}</span>
          <input
            type="file"
            id={`${name}_id`}
            name={name}
            ref={innerRef}
            accept="image/*"
            onChange={handleFileChange}
            className="sr-only"
          />
        </label>

        {displaySrc && (
          <div className="relative h-24 w-40 overflow-hidden rounded-lg border border-rule bg-paper-subtle">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={displaySrc}
              alt="Selected preview"
              className="h-full w-full object-cover"
            />
          </div>
        )}
      </div>
      {error && <p className="mt-1 text-xs font-medium text-red-600">{error}</p>}
    </div>
  );
}
