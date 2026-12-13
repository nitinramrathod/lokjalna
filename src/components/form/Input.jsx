import React from "react";

export default function Input({
  onChange,
  value,
  type = "text",
  as,
  id,
  name,
  label,
  placeholder,
  error,
  className = "",
  rows = 3,
  ...props
}) {
  const inputId = id || `${name}_id`;
  const baseClass =
    "w-full rounded-lg border border-rule bg-paper px-3.5 text-sm text-ink placeholder:text-ink-faint transition-colors focus:border-brand focus:bg-paper-card focus:outline-none focus:ring-2 focus:ring-brand/15";

  return (
    <div className={className}>
      {label && (
        <label
          htmlFor={inputId}
          className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-secondary"
        >
          {label}
        </label>
      )}

      {as === "textarea" ? (
        <textarea
          id={inputId}
          name={name}
          rows={rows}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className={`${baseClass} py-2.5`}
          {...props}
        />
      ) : (
        <input
          id={inputId}
          name={name}
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className={`${baseClass} h-10`}
          {...props}
        />
      )}

      {error && <p className="mt-1 text-xs font-medium text-red-600">{error}</p>}
    </div>
  );
}
