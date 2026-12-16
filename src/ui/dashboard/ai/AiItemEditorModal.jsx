"use client";
import React, { useEffect, useState } from "react";
import { X, Save, ExternalLink, Loader2, CheckCircle2, AlertTriangle } from "lucide-react";
import Input from "@/components/form/Input";
import RTEInput from "@/components/form/RTE";
import SingleSelect from "@/components/form/SingleSelect";
import MultiSelect from "@/components/form/MultiSelect";
import ImageInput from "@/components/form/ImageInput";
import Button from "@/components/ui/Button";
import { uploadAiImage, validateAiContent } from "@/utils/services/ai.services";

function getPlainLength(html = "") {
  return String(html || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim().length;
}

export default function AiItemEditorModal({
  open,
  item,
  contentType,
  categories = [],
  tags = [],
  onClose,
  onSaveEdit,
}) {
  const [draft, setDraft] = useState(null);
  const [uploadingImg, setUploadingImg] = useState(false);
  const [validating, setValidating] = useState(false);
  const [uploadError, setUploadError] = useState("");

  useEffect(() => {
    if (open && item) {
      setDraft({ ...item });
      setUploadError("");
    }
  }, [open, item]);

  if (!open || !draft) return null;

  const isNewsOrArticle = contentType === "news" || contentType === "article";
  const plainLen = isNewsOrArticle ? getPlainLength(draft.long_description) : 0;

  const categoryOptions = categories.map((c) => ({
    label: c.name,
    value: c._id,
  }));

  const tagOptions = tags.map((t) => ({
    label: t.name,
    value: t._id,
  }));

  const selectedCategoryOption = draft.categoryId
    ? categoryOptions.find((o) => o.value === draft.categoryId) || null
    : draft.validation?.categoryMatch?._id
    ? categoryOptions.find((o) => o.value === draft.validation.categoryMatch._id) || null
    : null;

  const selectedTagOptions = Array.isArray(draft.tagIds)
    ? tagOptions.filter((o) => draft.tagIds.includes(o.value))
    : (draft.validation?.tagMatches || [])
        .filter((m) => m._id)
        .map((m) => tagOptions.find((o) => o.value === m._id))
        .filter(Boolean);

  const handleImageFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImg(true);
    setUploadError("");
    try {
      const res = await uploadAiImage(file);
      const url = res?.data?.url;
      if (url) {
        setDraft((prev) => ({ ...prev, image: url }));
      }
    } catch (err) {
      setUploadError(err?.response?.data?.message || "Failed to upload featured image.");
    } finally {
      setUploadingImg(false);
    }
  };

  const handleApply = async (e) => {
    e.preventDefault();
    setValidating(true);
    try {
      const res = await validateAiContent({
        contentType,
        items: [draft],
      });
      const validated = res?.data?.items?.[0] || draft;
      onSaveEdit(validated);
      onClose();
    } catch {
      onSaveEdit(draft);
      onClose();
    } finally {
      setValidating(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-3 backdrop-blur-[1px] sm:p-6"
      role="dialog"
      aria-modal="true"
    >
      <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-rule bg-paper-card shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-rule px-5 py-4">
          <div>
            <h2 className="font-serif text-lg font-bold text-ink">
              Edit Generated {contentType.charAt(0).toUpperCase() + contentType.slice(1)}
            </h2>
            <p className="text-xs text-ink-muted">
              Review and refine content before saving as an inactive draft.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close editor"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-rule text-ink-muted hover:bg-paper-subtle hover:text-ink"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleApply} className="flex-1 space-y-5 overflow-y-auto p-5">
          {isNewsOrArticle && (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Headline / Title"
                  name="name"
                  value={draft.name || ""}
                  onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                  required
                />
                <Input
                  label="URL Slug"
                  name="slug"
                  value={draft.slug || ""}
                  onChange={(e) => setDraft({ ...draft, slug: e.target.value })}
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                  Short Description / Excerpt
                </label>
                <textarea
                  rows={2}
                  value={draft.short_description || ""}
                  onChange={(e) => setDraft({ ...draft, short_description: e.target.value })}
                  className="w-full rounded-lg border border-rule bg-paper px-3.5 py-2.5 text-sm text-ink focus:border-brand focus:outline-none"
                />
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                    Full Article Body
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      plainLen >= 2000 && plainLen <= 7000
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-red-50 text-red-700"
                    }`}
                  >
                    {plainLen >= 2000 && plainLen <= 7000 ? (
                      <CheckCircle2 className="h-3.5 w-3.5" />
                    ) : (
                      <AlertTriangle className="h-3.5 w-3.5" />
                    )}
                    {plainLen.toLocaleString()} chars (min 2,000 / max 7,000)
                  </span>
                </div>
                <RTEInput
                  name="long_description"
                  value={draft.long_description || ""}
                  onChange={(val) => setDraft({ ...draft, long_description: val })}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <SingleSelect
                    label="Category"
                    name="categoryId"
                    options={categoryOptions}
                    value={selectedCategoryOption}
                    onChange={(opt) =>
                      setDraft({
                        ...draft,
                        categoryId: opt?.value || null,
                        suggestedCategory: opt?.label || draft.suggestedCategory,
                      })
                    }
                    placeholder="Select existing category..."
                    isClearable
                  />
                  {!selectedCategoryOption && draft.suggestedCategory && (
                    <p className="mt-1 text-xs text-amber-700">
                      AI suggested new category: <strong>{draft.suggestedCategory}</strong> (will be created as inactive if saved by Admin/Editor)
                    </p>
                  )}
                </div>

                <div>
                  <MultiSelect
                    label="Existing Tags"
                    name="tagIds"
                    options={tagOptions}
                    value={selectedTagOptions}
                    onChange={(opts) =>
                      setDraft({
                        ...draft,
                        tagIds: (opts || []).map((o) => o.value),
                      })
                    }
                    placeholder="Select existing tags..."
                  />
                  {Array.isArray(draft.suggestedTags) && draft.suggestedTags.length > 0 && (
                    <p className="mt-1 text-xs text-ink-muted">
                      AI tags: {draft.suggestedTags.join(", ")}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Location"
                  name="location"
                  value={draft.location || ""}
                  onChange={(e) => setDraft({ ...draft, location: e.target.value })}
                />
                <Input
                  label="Keywords / Entities (comma-separated)"
                  name="entities"
                  value={Array.isArray(draft.entities) ? draft.entities.join(", ") : ""}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      entities: e.target.value
                        .split(",")
                        .map((s) => s.trim())
                        .filter(Boolean),
                    })
                  }
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="SEO Meta Title"
                  name="seoTitle"
                  value={draft.seoTitle || ""}
                  onChange={(e) => setDraft({ ...draft, seoTitle: e.target.value })}
                />
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                    SEO Meta Description
                  </label>
                  <textarea
                    rows={2}
                    value={draft.seoDescription || ""}
                    onChange={(e) => setDraft({ ...draft, seoDescription: e.target.value })}
                    className="w-full rounded-lg border border-rule bg-paper px-3.5 py-2 text-sm text-ink focus:border-brand focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <ImageInput
                    label="Featured Image (Optional — uploads to Cloudinary)"
                    name="ai_featured_image"
                    src={draft.image || ""}
                    placeholder={uploadingImg ? "Uploading..." : "Choose featured image"}
                    onChange={handleImageFile}
                  />
                  {uploadingImg && (
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-brand">
                      <Loader2 className="h-3.5 w-3.5 animate-spin" /> Uploading image...
                    </p>
                  )}
                  {uploadError && <p className="mt-1 text-xs text-red-600">{uploadError}</p>}
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                    Research & Editorial Notes
                  </label>
                  <textarea
                    rows={3}
                    value={draft.researchNotes || ""}
                    onChange={(e) => setDraft({ ...draft, researchNotes: e.target.value })}
                    className="w-full rounded-lg border border-rule bg-paper px-3.5 py-2 text-sm text-ink focus:border-brand focus:outline-none"
                  />
                </div>
              </div>

              {Array.isArray(draft.sourceUrls) && draft.sourceUrls.length > 0 && (
                <div className="rounded-lg border border-rule bg-paper p-3.5">
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                    Source References ({draft.sourceUrls.length})
                  </p>
                  <ul className="space-y-1.5 text-xs">
                    {draft.sourceUrls.map((src, i) => (
                      <li key={i} className="flex items-center justify-between gap-2">
                        <a
                          href={src.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 truncate text-brand hover:underline"
                        >
                          <ExternalLink className="h-3 w-3 shrink-0" />
                          {src.title || src.publisher || src.url}
                        </a>
                        {src.publishedAt && (
                          <span className="shrink-0 text-ink-muted">{src.publishedAt}</span>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          )}

          {contentType === "category" && (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Category Name"
                  name="name"
                  value={draft.name || ""}
                  onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                  required
                />
                <Input
                  label="Slug"
                  name="slug"
                  value={draft.slug || ""}
                  onChange={(e) => setDraft({ ...draft, slug: e.target.value })}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={draft.description || ""}
                  onChange={(e) => setDraft({ ...draft, description: e.target.value })}
                  className="w-full rounded-lg border border-rule bg-paper px-3.5 py-2 text-sm text-ink focus:border-brand focus:outline-none"
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="SEO Title"
                  name="seoTitle"
                  value={draft.seoTitle || ""}
                  onChange={(e) => setDraft({ ...draft, seoTitle: e.target.value })}
                />
                <Input
                  label="SEO Description"
                  name="seoDescription"
                  value={draft.seoDescription || ""}
                  onChange={(e) => setDraft({ ...draft, seoDescription: e.target.value })}
                />
              </div>
            </>
          )}

          {contentType === "tag" && (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Tag Name"
                  name="name"
                  value={draft.name || ""}
                  onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                  required
                />
                <Input
                  label="Slug"
                  name="slug"
                  value={draft.slug || ""}
                  onChange={(e) => setDraft({ ...draft, slug: e.target.value })}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={draft.description || ""}
                  onChange={(e) => setDraft({ ...draft, description: e.target.value })}
                  className="w-full rounded-lg border border-rule bg-paper px-3.5 py-2 text-sm text-ink focus:border-brand focus:outline-none"
                />
              </div>
            </>
          )}

          {contentType === "faq" && (
            <>
              <Input
                label="Question"
                name="question"
                value={draft.question || ""}
                onChange={(e) => setDraft({ ...draft, question: e.target.value })}
                required
              />
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                  Answer
                </label>
                <textarea
                  rows={4}
                  value={draft.answer || ""}
                  onChange={(e) => setDraft({ ...draft, answer: e.target.value })}
                  className="w-full rounded-lg border border-rule bg-paper px-3.5 py-2.5 text-sm text-ink focus:border-brand focus:outline-none"
                  required
                />
              </div>
              <Input
                label="FAQ Category"
                name="category"
                value={draft.category || "General"}
                onChange={(e) => setDraft({ ...draft, category: e.target.value })}
              />
            </>
          )}

          {/* Footer */}
          <div className="flex items-center justify-end gap-3 border-t border-rule pt-4">
            <Button type="button" variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={validating || uploadingImg}>
              {validating ? (
                <>
                  <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
                  Validating...
                </>
              ) : (
                <>
                  <Save className="mr-1.5 h-4 w-4" />
                  Apply Changes
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
