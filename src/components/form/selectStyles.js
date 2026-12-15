export const editorialSelectStyles = {
  control: (base, state) => ({
    ...base,
    minHeight: "40px",
    borderRadius: "0.5rem",
    backgroundColor: state.isDisabled
      ? "rgb(var(--color-paper-subtle))"
      : state.isFocused
      ? "rgb(var(--color-paper-card))"
      : "rgb(var(--color-paper))",
    borderColor: state.isFocused ? "#b91c1c" : "rgb(var(--color-rule))",
    boxShadow: state.isFocused ? "0 0 0 2px rgba(185, 28, 28, 0.15)" : "none",
    color: "rgb(var(--color-ink))",
    fontSize: "0.875rem",
    "&:hover": {
      borderColor: "#b91c1c",
    },
  }),
  menu: (base) => ({
    ...base,
    zIndex: 50,
    backgroundColor: "rgb(var(--color-paper-card))",
    border: "1px solid rgb(var(--color-rule))",
    borderRadius: "0.5rem",
    boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.25)",
    overflow: "hidden",
  }),
  menuList: (base) => ({
    ...base,
    backgroundColor: "rgb(var(--color-paper-card))",
    padding: "4px",
  }),
  option: (base, state) => ({
    ...base,
    borderRadius: "0.375rem",
    fontSize: "0.875rem",
    cursor: "pointer",
    backgroundColor: state.isSelected
      ? "#b91c1c"
      : state.isFocused
      ? "rgb(var(--color-paper-subtle))"
      : "transparent",
    color: state.isSelected ? "#ffffff" : "rgb(var(--color-ink))",
    "&:active": {
      backgroundColor: "#991b1b",
      color: "#ffffff",
    },
  }),
  singleValue: (base) => ({
    ...base,
    color: "rgb(var(--color-ink))",
  }),
  input: (base) => ({
    ...base,
    color: "rgb(var(--color-ink))",
  }),
  placeholder: (base) => ({
    ...base,
    color: "rgb(var(--color-ink-muted))",
  }),
  indicatorSeparator: (base) => ({
    ...base,
    backgroundColor: "rgb(var(--color-rule))",
  }),
  dropdownIndicator: (base) => ({
    ...base,
    color: "rgb(var(--color-ink-muted))",
    "&:hover": {
      color: "rgb(var(--color-ink))",
    },
  }),
  clearIndicator: (base) => ({
    ...base,
    color: "rgb(var(--color-ink-muted))",
    "&:hover": {
      color: "#b91c1c",
    },
  }),
  multiValue: (base) => ({
    ...base,
    backgroundColor: "rgb(var(--color-paper-subtle))",
    borderRadius: "0.375rem",
    border: "1px solid rgb(var(--color-rule))",
  }),
  multiValueLabel: (base) => ({
    ...base,
    color: "rgb(var(--color-ink))",
    fontSize: "0.75rem",
    fontWeight: 500,
  }),
  multiValueRemove: (base) => ({
    ...base,
    color: "rgb(var(--color-ink-muted))",
    "&:hover": {
      backgroundColor: "#b91c1c",
      color: "#ffffff",
    },
  }),
  noOptionsMessage: (base) => ({
    ...base,
    color: "rgb(var(--color-ink-muted))",
    fontSize: "0.875rem",
  }),
};
