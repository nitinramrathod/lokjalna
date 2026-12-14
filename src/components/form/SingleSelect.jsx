"use client";
import React from "react";
import Select from "react-select";

const selectStyles = {
  control: (base, state) => ({
    ...base,
    minHeight: "40px",
    borderRadius: "0.5rem",
    backgroundColor: state.isDisabled ? "#f3f1ec" : state.isFocused ? "#ffffff" : "#fafaf8",
    borderColor: state.isFocused ? "#b91c1c" : "#e5e2da",
    boxShadow: state.isFocused ? "0 0 0 2px rgba(185, 28, 28, 0.15)" : "none",
    fontSize: "0.875rem",
    "&:hover": {
      borderColor: "#b91c1c",
    },
  }),
  menu: (base) => ({
    ...base,
    zIndex: 40,
  }),
};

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
        styles={selectStyles}
        classNamePrefix="select"
      />
      {error && <p className="mt-1 text-xs font-medium text-red-600">{error}</p>}
    </div>
  );
}
