"use client";
import React, { useState } from "react";
import Input from "@/components/form/Input";
import Button from "@/components/ui/Button";
import { postTag } from "@/utils/services/dashboard.services";

export default function AddTag({ callback, handleClose }) {
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setError("Tag name is required");
      return;
    }
    setLoading(true);
    setError("");

    const formData = new FormData();
    formData.append("name", name.trim());

    try {
      await postTag(formData);
      setName("");
      if (callback) callback();
      if (handleClose) handleClose();
    } catch (err) {
      console.error("Error creating tag:", err);
      setError(err?.response?.data?.message || "Failed to create tag.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <Input
        label="Tag Name"
        id="tag-name"
        name="name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="e.g. Jalna, Elections, Agriculture"
        error={error}
      />

      <div className="flex items-center justify-end gap-2 pt-2">
        <Button type="button" variant="outline" onClick={handleClose}>
          Cancel
        </Button>
        <Button type="submit" loading={loading}>
          Create Tag
        </Button>
      </div>
    </form>
  );
}
