"use client";
import React, { useState } from "react";
import Input from "@/components/form/Input";
import Button from "@/components/ui/Button";
import { postCategory } from "@/utils/services/dashboard.services";

export default function AddCategory({ callback, handleClose }) {
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setError("Category name is required");
      return;
    }
    setLoading(true);
    setError("");

    const formData = new FormData();
    formData.append("name", name.trim());

    try {
      await postCategory(formData);
      setName("");
      if (callback) callback();
      if (handleClose) handleClose();
    } catch (err) {
      console.error("Error creating category:", err);
      setError(err?.response?.data?.message || "Failed to create category.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <Input
        label="Category Name"
        id="category-name"
        name="name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="e.g. Local News, Politics, Sports"
        error={error}
      />

      <div className="flex items-center justify-end gap-2 pt-2">
        <Button type="button" variant="outline" onClick={handleClose}>
          Cancel
        </Button>
        <Button type="submit" loading={loading}>
          Create Category
        </Button>
      </div>
    </form>
  );
}
