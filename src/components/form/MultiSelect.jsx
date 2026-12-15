"use client";
import React from "react";
import Select from "react-select";
import { editorialSelectStyles } from "./selectStyles";

export default function MultiSelect({
  onChange,
  name,
  id,
  error,
  placeholder,
  label,
  value,
  defaultValue,
  options,
}) {
  const inputId = id || `${name || "multiselect"}-label`;
  return (
    <div>
      {label && (
        <label
          htmlFor={inputId}
          className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-secondary"
        >
          {label}
        </label>
      )}
      <Select
        inputId={inputId}
        onChange={onChange}
        {...(value !== undefined ? { value } : { defaultValue })}
        isMulti
        options={options}
        styles={editorialSelectStyles}
        classNamePrefix="select"
        placeholder={placeholder}
      />
      {error && <p className="mt-1 text-xs font-medium text-red-600">{error}</p>}
    </div>
  );
}
