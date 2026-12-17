"use client";
import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ArrowLeft, Save, AlertCircle, Check, CheckCircle2, Radio, Star } from "lucide-react";
import ImageInput from "@/components/form/ImageInput";
import Input from "@/components/form/Input";
import MultiSelect from "@/components/form/MultiSelect";
import RTEInput from "@/components/form/RTE";
import SingleSelect from "@/components/form/SingleSelect";
import Button from "@/components/ui/Button";
import { transformToOptions } from "@/utils/helper/transformToOptions";
import {
  fetchCategories,
  fetchTags,
} from "@/utils/services/dashboard.services";
import {
  getStates,
  getDistricts,
  getSubDistricts,
} from "@/utils/services/location.services";
import { PLACEMENT_SECTIONS } from "@/utils/constants/placements.constant";
import { getSingleNews, postNews, updateNews } from "@/utils/services/news.services";

const COUNTRY_OPTIONS = [
  { label: "India", value: "India" },
  { label: "Other", value: "Other" },
];

const formatDefaultData = (raw) => {
  if (!raw) {
    return {
      country: { label: "India", value: "India" },
      isBreaking: false,
      isFeatured: false,
      placements: [],
    };
  }
  const parsedDate = raw.publish_date ? new Date(raw.publish_date) : null;
  const formattedDate =
    parsedDate && !isNaN(parsedDate.getTime())
      ? parsedDate.toISOString().split("T")[0]
      : raw.publish_date || "";

  return {
    ...raw,
    publish_date: formattedDate,
    tags: transformToOptions(raw?.tags),
    category: transformToOptions(raw?.category),
    country: raw?.country
      ? { label: raw.country, value: raw.country }
      : { label: "India", value: "India" },
    state: transformToOptions(raw?.state),
    district: transformToOptions(raw?.district),
    subDistrict: transformToOptions(raw?.subDistrict),
    isBreaking: Boolean(raw?.isBreaking),
    isFeatured: Boolean(raw?.isFeatured),
    placements: Array.isArray(raw?.placements) ? raw.placements : [],
  };
};

export default function NewsDetailForm({ defaultData = null, editId = null }) {
  const pathname = usePathname();
  const router = useRouter();
  const isArticleRoute = pathname?.includes("/dashboard/articles");

  const [data, setData] = useState(() => formatDefaultData(defaultData));
  const resolvedType =
    (typeof data?.type === "string" ? data.type : data?.type?.value) ||
    (isArticleRoute ? "article" : "news");
  const fileInputRef = useRef(null);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (defaultData || !editId) return;
    let active = true;
    getSingleNews(editId)
      .then((res) => {
        if (active && res?.data) {
          setData(formatDefaultData(res.data));
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [defaultData, editId]);

  const [dropdownOptions, setDropdownOptions] = useState({
    categories: [],
    tags: [],
    states: [],
    districts: [],
    subDistricts: [],
  });

  const saveNews = data?._id ? updateNews : postNews;
  const backHref = isArticleRoute ? "/dashboard/articles" : "/dashboard/news";

  const plainBodyLength = String(data?.long_description || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim().length;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;
    setErrors({});
    setFormError("");
    setSuccessMessage("");

    if (plainBodyLength > 7000) {
      setErrors({ long_description: "Main body should not exceed 7000 characters." });
      setFormError("Main body exceeds the 7000 character limit.");
      return;
    }

    setLoading(true);

    const formData = new FormData();

    for (const [key, value] of Object.entries(data)) {
      if (
        value !== undefined &&
        value !== null &&
        ![
          "tags",
          "category",
          "type",
          "publisher",
          "country",
          "state",
          "district",
          "subDistrict",
          "isBreaking",
          "isFeatured",
          "placements",
          "_id",
          "__v",
          "createdAt",
          "updatedAt",
          "slug",
          "views",
          "likesCount",
          "reviewedBy",
          "generatedBy",
          "sourceUrls",
          "entities",
          "relatedArticles",
          "aiGenerated",
          "aiPrompt",
          "rejectionReason",
          "researchNotes",
        ].includes(key) && typeof value !== "object"
      ) {
        formData.append(key, value);
      }
    }

    formData.set("type", resolvedType);
    formData.set("country", data?.country?.value || "India");
    formData.set("isBreaking", String(Boolean(data?.isBreaking)));
    formData.set("isFeatured", String(Boolean(data?.isFeatured)));
    if (Array.isArray(data?.placements) && data.placements.length > 0) {
      data.placements.forEach((p, idx) => {
        formData.append(`placements[${idx}]`, p);
      });
    } else {
      formData.set("placements", "[]");
    }

    if (data?.state?.value) formData.set("state", data.state.value);
    if (data?.district?.value) formData.set("district", data.district.value);
    if (data?.subDistrict?.value) formData.set("subDistrict", data.subDistrict.value);

    const file = fileInputRef.current?.files?.[0];
    if (file) {
      formData.append("image", file);
    }

    if (Array.isArray(data?.tags) && data.tags.length > 0) {
      data.tags.forEach((tag, index) => {
        if (tag?.value) {
          formData.append(`tags[${index}]`, tag.value);
        }
      });
    } else {
      formData.set("tags", "[]");
    }

    if (data?.category?.value) {
      formData.set("category", data.category.value);
    }

    try {
      const res = await saveNews(formData, data?._id);
      setSuccessMessage(
        res?.data?.message ||
          (data?._id ? "News updated successfully!" : "News created successfully!")
      );
      setTimeout(() => {
        router.push(backHref);
      }, 900);
    } catch (err) {
      const apiErrors = err?.response?.data?.errors || {};
      setErrors(apiErrors);
      const firstFieldError = Object.values(apiErrors)[0];
      setFormError(
        firstFieldError ||
          err?.response?.data?.message ||
          "Please check the highlighted fields and try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    setData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleRTEChange = (value, name) => {
    setData((prev) => ({ ...prev, [name]: value }));
  };

  const handleDropdownChange = (selected, name) => {
    setData((prev) => ({
      ...prev,
      [name]: selected,
    }));
  };

  useEffect(() => {
    const fetchDropdowns = async () => {
      try {
        const [categoryRes, tagRes, stateList] = await Promise.all([
          fetchCategories(),
          fetchTags(),
          getStates(),
        ]);

        const initialStateId = defaultData?.state?._id || defaultData?.state;
        const initialDistrictId = defaultData?.district?._id || defaultData?.district;

        const [districtList, subDistrictList] = await Promise.all([
          initialStateId ? getDistricts(initialStateId) : Promise.resolve([]),
          initialDistrictId ? getSubDistricts(initialDistrictId) : Promise.resolve([]),
        ]);

        setDropdownOptions({
          categories: transformToOptions(categoryRes?.data?.data) || [],
          tags: transformToOptions(tagRes?.data?.data) || [],
          states: transformToOptions(stateList) || [],
          districts: transformToOptions(districtList) || [],
          subDistricts: transformToOptions(subDistrictList) || [],
        });
      } catch (error) {
        console.error("Error fetching dropdown data:", error);
      }
    };
    fetchDropdowns();
  }, [defaultData]);

  const handleStateChange = async (selected) => {
    setData((prev) => ({
      ...prev,
      state: selected,
      district: null,
      subDistrict: null,
    }));
    setDropdownOptions((prev) => ({ ...prev, districts: [], subDistricts: [] }));
    if (selected?.value) {
      const distList = await getDistricts(selected.value).catch(() => []);
      setDropdownOptions((prev) => ({
        ...prev,
        districts: transformToOptions(distList) || [],
      }));
    }
  };

  const handleDistrictChange = async (selected) => {
    setData((prev) => ({
      ...prev,
      district: selected,
      subDistrict: null,
    }));
    setDropdownOptions((prev) => ({ ...prev, subDistricts: [] }));
    if (selected?.value) {
      const subList = await getSubDistricts(selected.value).catch(() => []);
      setDropdownOptions((prev) => ({
        ...prev,
        subDistricts: transformToOptions(subList) || [],
      }));
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            href={backHref}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-rule bg-paper-card text-ink-secondary hover:border-brand hover:text-brand"
            aria-label="Back to list"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1 className="font-serif text-2xl font-bold text-ink">
              {defaultData?._id
                ? isArticleRoute
                  ? "Update Article"
                  : "Update Story"
                : isArticleRoute
                ? "Create Article"
                : "Create News Story"}
            </h1>
            <p className="text-xs text-ink-muted">
              Fill in the headline, editorial body, cover image, and regional metadata.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            href={backHref}
            className="inline-flex h-10 items-center rounded-lg border border-rule bg-paper-card px-4 text-sm font-medium text-ink-secondary hover:bg-paper-subtle"
          >
            Cancel
          </Link>
          <Button type="submit" loading={loading}>
            <Save className="h-4 w-4" aria-hidden="true" />
            {defaultData?._id
              ? "Save Changes"
              : isArticleRoute
              ? "Publish Article"
              : "Publish Story"}
          </Button>
        </div>
      </div>

      {successMessage && (
        <div
          role="status"
          className="flex items-center gap-2.5 rounded-lg border border-emerald-200 bg-emerald-50 p-3.5 text-sm font-medium text-emerald-800"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
          <span>{successMessage}</span>
        </div>
      )}

      {formError && (
        <div
          role="alert"
          className="flex items-center gap-2.5 rounded-lg border border-red-200 bg-red-50 p-3.5 text-sm text-red-800"
        >
          <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
          <span>{formError}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Main Editorial Content + Media/Taxonomy */}
        <div className="space-y-5 rounded-xl border border-rule bg-paper-card p-5 shadow-editorial sm:p-6 lg:col-span-8">
          <Input
            onChange={handleInputChange}
            value={data?.name || ""}
            type="text"
            id="name"
            name="name"
            label="Headline"
            placeholder="Enter compelling headline"
            error={errors?.name}
          />

          <Input
            onChange={handleInputChange}
            value={data?.short_description || ""}
            as="textarea"
            name="short_description"
            id="short_description"
            label="Short Description / Standfirst"
            placeholder="Write a concise 1–2 sentence summary for readers and SEO"
            rows={3}
            error={errors?.short_description}
          />

          <div>
            <RTEInput
              onChange={handleRTEChange}
              value={data?.long_description || ""}
              name="long_description"
              id="long_description"
              label={isArticleRoute ? "Article Body" : "News Body"}
              placeholder="Write the full report here..."
              error={errors?.long_description}
            />
            <div className="mt-1.5 flex justify-end text-xs">
              <span
                className={
                  plainBodyLength > 7000
                    ? "font-semibold text-red-600"
                    : "text-ink-muted"
                }
              >
                {plainBodyLength} / 7000 characters
              </span>
            </div>
          </div>

          <div className="border-t border-rule pt-5 space-y-5">
            <h2 className="font-serif text-base font-bold text-ink">
              Cover Image, Category &amp; Attribution
            </h2>

            <ImageInput
              id="image"
              name="image"
              label="Featured Cover Image"
              innerRef={fileInputRef}
              placeholder="Upload cover image"
              error={errors?.image}
              src={data?.image}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <SingleSelect
                label="Category"
                id="Category"
                name="category"
                defaultValue={data?.category}
                value={data?.category}
                onChange={(e) => handleDropdownChange(e, "category")}
                options={dropdownOptions.categories}
                error={errors?.category}
              />

              <Input
                onChange={handleInputChange}
                value={data?.author_name || ""}
                id="author_name"
                name="author_name"
                label="Author Name"
                placeholder="Reporter / Writer name"
                error={errors?.author_name}
              />
            </div>

            <MultiSelect
              label="Tags"
              id="Tags"
              name="tags"
              value={data?.tags || []}
              onChange={(e) => handleDropdownChange(e, "tags")}
              options={dropdownOptions.tags}
              error={errors?.tags}
            />
          </div>
        </div>

        {/* Right Metadata & Geographic Sidebar */}
        <div className="space-y-5 rounded-xl border border-rule bg-paper-card p-5 shadow-editorial sm:p-6 lg:col-span-4 h-fit">
          <h2 className="border-b border-rule pb-2.5 font-serif text-base font-bold text-ink">
            Publishing &amp; Location
          </h2>

          <Input
            onChange={handleInputChange}
            value={data?.publish_date ? String(data.publish_date).slice(0, 10) : ""}
            id="publish_date"
            name="publish_date"
            label="Publish Date"
            type="date"
            error={errors?.publish_date}
          />

          <Input
            onChange={handleInputChange}
            value={data?.location || ""}
            type="text"
            id="location"
            name="location"
            label="Location *"
            placeholder="e.g. Jalna, Maharashtra"
            error={errors?.location}
          />

          <div className="border-t border-rule pt-4 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
              Detail Address (Optional)
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <SingleSelect
                label="Country"
                id="Country"
                name="country"
                value={data?.country || { label: "India", value: "India" }}
                onChange={(e) => handleDropdownChange(e, "country")}
                options={COUNTRY_OPTIONS}
              />

              <SingleSelect
                label="State"
                id="State"
                name="state"
                isClearable
                placeholder="Select state..."
                value={data?.state || null}
                onChange={handleStateChange}
                options={dropdownOptions.states}
                error={errors?.state}
              />

              <SingleSelect
                label="District"
                id="District"
                name="district"
                isClearable
                isDisabled={!data?.state}
                placeholder={data?.state ? "Select district..." : "State first"}
                value={data?.district || null}
                onChange={handleDistrictChange}
                options={dropdownOptions.districts}
                error={errors?.district}
              />

              <SingleSelect
                label="Sub-district"
                id="SubDistrict"
                name="subDistrict"
                isClearable
                isDisabled={!data?.district}
                placeholder={data?.district ? "Select..." : "District first"}
                value={data?.subDistrict || null}
                onChange={(e) => handleDropdownChange(e, "subDistrict")}
                options={dropdownOptions.subDistricts}
                error={errors?.subDistrict}
              />
            </div>
          </div>

          <div className="border-t border-rule pt-4 space-y-3.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
              Visibility &amp; Page Placement
            </p>

            {/* Primary Highlight Custom Checkboxes */}
            <div className="space-y-2">
              <label
                className={`flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 cursor-pointer transition-all ${
                  data?.isBreaking
                    ? "border-brand bg-brand/5 shadow-sm"
                    : "border-rule bg-paper hover:border-brand/40"
                }`}
              >
                <input
                  type="checkbox"
                  checked={Boolean(data?.isBreaking)}
                  onChange={(e) =>
                    setData((prev) => ({ ...prev, isBreaking: e.target.checked }))
                  }
                  className="sr-only"
                />
                <span className="flex items-center gap-2.5 text-xs font-semibold text-ink">
                  <Radio
                    className={`h-4 w-4 ${
                      data?.isBreaking ? "text-brand" : "text-ink-muted"
                    }`}
                  />
                  Scrolling Breaking News Ticker
                </span>
                <span
                  aria-hidden="true"
                  className={`flex h-5 w-5 items-center justify-center rounded-md border transition-colors ${
                    data?.isBreaking
                      ? "border-brand bg-brand text-white"
                      : "border-rule bg-paper-card"
                  }`}
                >
                  {data?.isBreaking && <Check className="h-3.5 w-3.5 stroke-[2.5]" />}
                </span>
              </label>

              <label
                className={`flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 cursor-pointer transition-all ${
                  data?.isFeatured
                    ? "border-amber-500/70 bg-amber-50/70 dark:bg-amber-950/25 shadow-sm"
                    : "border-rule bg-paper hover:border-amber-500/40"
                }`}
              >
                <input
                  type="checkbox"
                  checked={Boolean(data?.isFeatured)}
                  onChange={(e) =>
                    setData((prev) => ({ ...prev, isFeatured: e.target.checked }))
                  }
                  className="sr-only"
                />
                <span className="flex items-center gap-2.5 text-xs font-semibold text-ink">
                  <Star
                    className={`h-4 w-4 ${
                      data?.isFeatured
                        ? "text-amber-500 fill-amber-500"
                        : "text-ink-muted"
                    }`}
                  />
                  Feature in Homepage Hero Slider (Max 10)
                </span>
                <span
                  aria-hidden="true"
                  className={`flex h-5 w-5 items-center justify-center rounded-md border transition-colors ${
                    data?.isFeatured
                      ? "border-amber-500 bg-amber-500 text-white"
                      : "border-rule bg-paper-card"
                  }`}
                >
                  {data?.isFeatured && <Check className="h-3.5 w-3.5 stroke-[2.5]" />}
                </span>
              </label>
            </div>

            {/* Section Placement Custom Checkboxes */}
            <div className="pt-2 space-y-2 border-t border-rule/60">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                Pin to Specific Sections
              </p>
              <div className="grid grid-cols-1 gap-1.5">
                {PLACEMENT_SECTIONS.map((sec) => {
                  const checked = (data?.placements || []).includes(sec.id);
                  return (
                    <label
                      key={sec.id}
                      className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 cursor-pointer transition-all ${
                        checked
                          ? "border-brand/60 bg-brand/5 text-ink"
                          : "border-rule/80 bg-paper text-ink-secondary hover:border-rule hover:bg-paper-subtle/50"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => {
                          const current = data?.placements || [];
                          const next = checked
                            ? current.filter((item) => item !== sec.id)
                            : [...current, sec.id];
                          setData((prev) => ({ ...prev, placements: next }));
                        }}
                        className="sr-only"
                      />
                      <span className="text-xs font-medium">{sec.label}</span>
                      <span
                        aria-hidden="true"
                        className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors ${
                          checked
                            ? "border-brand bg-brand text-white"
                            : "border-rule bg-paper-card"
                        }`}
                      >
                        {checked && <Check className="h-3 w-3 stroke-[2.5]" />}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Editorial & SEO Metadata */}
          <div className="rounded-xl border border-rule bg-paper-card p-5 shadow-editorial space-y-3.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-ink-secondary">
              Editorial Attribution &amp; SEO
            </h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                  Content Label
                </label>
                <select
                  value={data?.contentLabel || "news"}
                  onChange={(e) =>
                    setData((prev) => ({ ...prev, contentLabel: e.target.value }))
                  }
                  className="w-full rounded-lg border border-rule bg-paper px-3 py-2 text-xs text-ink focus:border-brand focus:outline-none"
                >
                  <option value="news">Standard News</option>
                  <option value="opinion">Opinion / Editorial</option>
                  <option value="press_release">Press Release</option>
                  <option value="sponsored">Sponsored</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                  Schedule Publish (Optional)
                </label>
                <input
                  type="datetime-local"
                  value={
                    data?.scheduledAt
                      ? new Date(data.scheduledAt).toISOString().slice(0, 16)
                      : ""
                  }
                  onChange={(e) =>
                    setData((prev) => ({ ...prev, scheduledAt: e.target.value }))
                  }
                  className="w-full rounded-lg border border-rule bg-paper px-3 py-2 text-xs text-ink focus:border-brand focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                  Taluka (Jalna)
                </label>
                <input
                  type="text"
                  value={data?.taluka || ""}
                  onChange={(e) =>
                    setData((prev) => ({ ...prev, taluka: e.target.value }))
                  }
                  placeholder="e.g. Ambad, Bhokardan, Jalna"
                  className="w-full rounded-lg border border-rule bg-paper px-3 py-2 text-xs text-ink focus:border-brand focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                  Village / Locality
                </label>
                <input
                  type="text"
                  value={data?.village || ""}
                  onChange={(e) =>
                    setData((prev) => ({ ...prev, village: e.target.value }))
                  }
                  placeholder="Optional village or ward"
                  className="w-full rounded-lg border border-rule bg-paper px-3 py-2 text-xs text-ink focus:border-brand focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                  Photo Credit
                </label>
                <input
                  type="text"
                  value={data?.photoCredit || ""}
                  onChange={(e) =>
                    setData((prev) => ({ ...prev, photoCredit: e.target.value }))
                  }
                  placeholder="Photographer / Source credit"
                  className="w-full rounded-lg border border-rule bg-paper px-3 py-2 text-xs text-ink focus:border-brand focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                  Source / Attribution
                </label>
                <input
                  type="text"
                  value={data?.sourceInfo || ""}
                  onChange={(e) =>
                    setData((prev) => ({ ...prev, sourceInfo: e.target.value }))
                  }
                  placeholder="Official statement / Bureau"
                  className="w-full rounded-lg border border-rule bg-paper px-3 py-2 text-xs text-ink focus:border-brand focus:outline-none"
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                Custom SEO Title (Optional)
              </label>
              <input
                type="text"
                value={data?.seoTitle || ""}
                onChange={(e) =>
                  setData((prev) => ({ ...prev, seoTitle: e.target.value }))
                }
                placeholder="Defaults to article headline"
                className="w-full rounded-lg border border-rule bg-paper px-3 py-2 text-xs text-ink focus:border-brand focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                Custom SEO Meta Description (Optional)
              </label>
              <textarea
                rows={2}
                value={data?.seoDescription || ""}
                onChange={(e) =>
                  setData((prev) => ({ ...prev, seoDescription: e.target.value }))
                }
                placeholder="Defaults to short summary"
                className="w-full rounded-lg border border-rule bg-paper px-3 py-2 text-xs text-ink focus:border-brand focus:outline-none"
              />
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}
