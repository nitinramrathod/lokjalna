import React from "react";
import { Pencil, Trash2 } from "lucide-react";

export default function DeleteButton({ type = "DELETE", onClick }) {
  if (type === "EDIT") {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-label="Edit item"
        title="Edit"
        className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-rule bg-paper-card text-ink-secondary transition-colors hover:border-brand hover:text-brand"
      >
        <Pencil className="h-3.5 w-3.5" />
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Delete item"
      title="Delete"
      className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-rule bg-paper-card text-red-600 transition-colors hover:border-red-300 hover:bg-red-50"
    >
      <Trash2 className="h-3.5 w-3.5" />
    </button>
  );
}
