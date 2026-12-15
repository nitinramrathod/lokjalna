"use client";
import React from "react";
import Select from "react-select";
import { editorialSelectStyles } from "./selectStyles";

export default function SingleSelect({
  onChange,
  value,
  name,
  id,
  error,
  defaultValue,
  label,
  placeholder,
  options = [],
  isClearable = false,
  isDisabled = false,
}) {
  const inputId = id || `${name || "select"}-label`;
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
        defaultValue={defaultValue}
        value={value}
        placeholder={placeholder}
        onChange={onChange}
        options={options}
        isClearable={isClearable}
        isDisabled={isDisabled}
        styles={editorialSelectStyles}
        classNamePrefix="select"
      />
      {error && <p className="mt-1 text-xs font-medium text-red-600">{error}</p>}
    </div>
  );
}
