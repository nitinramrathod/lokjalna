"use client";
import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Save, AlertCircle } from "lucide-react";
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
import { postNews, updateNews } from "@/utils/services/news.services";

export default function NewsDetailForm({ defaultData = null }) {
  const formattedData = defaultData
    ? {
        ...defaultData,
        tags: transformToOptions(defaultData?.tags),
        category: transformToOptions(defaultData?.category),
        type: transformToOptions(defaultData?.type),
        state: transformToOptions(defaultData?.state),
        district: transformToOptions(defaultData?.district),
        subDistrict: transformToOptions(defaultData?.subDistrict),
        isBreaking: Boolean(defaultData?.isBreaking),
        isFeatured: Boolean(defaultData?.isFeatured),
      }
    : {
        type: { label: "News", value: "news" },
        isBreaking: false,
        isFeatured: false,
      };

  const [data, setData] = useState(formattedData);
  const fileInputRef = useRef(null);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const [dropdownOptions, setDropdownOptions] = useState({
    type: [
      { label: "News", value: "news" },
      { label: "Article", value: "article" },
    ],
    categories: [],
    tags: [],
    states: [],
    districts: [],
    subDistricts: [],
  });

  const saveNews = defaultData?._id ? updateNews : postNews;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrors({});
    setFormError("");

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
          "state",
          "district",
          "subDistrict",
          "isBreaking",
          "isFeatured",
        ].includes(key)
      ) {
        formData.append(key, value);
      }
    }

    formData.set("isBreaking", String(Boolean(data?.isBreaking)));
    formData.set("isFeatured", String(Boolean(data?.isFeatured)));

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
    }

    if (data?.category?.value) {
      formData.set("category", data.category.value);
    }

    if (data?.type?.value) {
      formData.set("type", data.type.value);
    }

    try {
      await saveNews(formData, defaultData?._id);
      router.push("/dashboard/news");
    } catch (err) {
      const apiErrors = err?.response?.data?.errors || {};
      setErrors(apiErrors);
      setFormError(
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

        setDropdownOptions((prev) => ({
          ...prev,
          categories: transformToOptions(categoryRes?.data?.data) || [],
          tags: transformToOptions(tagRes?.data?.data) || [],
          states: transformToOptions(stateList) || [],
          districts: transformToOptions(districtList) || [],
          subDistricts: transformToOptions(subDistrictList) || [],
        }));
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
            href="/dashboard/news"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-rule bg-paper-card text-ink-secondary hover:border-brand hover:text-brand"
            aria-label="Back to news list"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1 className="font-serif text-2xl font-bold text-ink">
              {defaultData?._id ? "Update Story" : "Create News Story"}
            </h1>
            <p className="text-xs text-ink-muted">
              Fill in the headline, summary, editorial body, and publishing metadata.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            href="/dashboard/news"
            className="inline-flex h-10 items-center rounded-lg border border-rule bg-paper-card px-4 text-sm font-medium text-ink-secondary hover:bg-paper-subtle"
          >
            Cancel
          </Link>
          <Button type="submit" loading={loading}>
            <Save className="h-4 w-4" aria-hidden="true" />
            {defaultData?._id ? "Update Story" : "Publish Story"}
          </Button>
        </div>
      </div>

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
        {/* Main Editorial Content */}
        <div className="space-y-5 rounded-xl border border-rule bg-paper-card p-5 shadow-editorial sm:p-6 lg:col-span-8">
          <Input
            onChange={handleInputChange}
            value={data?.name || ""}
            type="text"
            id="name"
            name="name"
            label="Headline"
            placeholder="Enter compelling news headline"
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

          <RTEInput
            onChange={handleRTEChange}
            value={data?.long_description || ""}
            name="long_description"
            id="long_description"
            label="Article Body"
            placeholder="Write the full news report here..."
            error={errors?.long_description}
          />
        </div>

        {/* Metadata Sidebar */}
        <div className="space-y-5 rounded-xl border border-rule bg-paper-card p-5 shadow-editorial sm:p-6 lg:col-span-4">
          <h2 className="border-b border-rule pb-2.5 font-serif text-base font-bold text-ink">
            Publishing Details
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

          <SingleSelect
            label="Content Type"
            id="Type"
            name="type"
            defaultValue={data?.type}
            value={data?.type}
            onChange={(e) => handleDropdownChange(e, "type")}
            options={dropdownOptions.type}
            error={errors?.type}
          />

          <MultiSelect
            label="Tags"
            id="Tags"
            name="tags"
            defaultValue={data?.tags}
            onChange={(e) => handleDropdownChange(e, "tags")}
            options={dropdownOptions.tags}
            error={errors?.tags}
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

          <SingleSelect
            label="State"
            id="State"
            name="state"
            value={data?.state || null}
            onChange={handleStateChange}
            options={dropdownOptions.states}
            error={errors?.state}
          />

          <SingleSelect
            label="District"
            id="District"
            name="district"
            value={data?.district || null}
            onChange={handleDistrictChange}
            options={dropdownOptions.districts}
            error={errors?.district}
          />

          <SingleSelect
            label="Sub-district / Taluka"
            id="SubDistrict"
            name="subDistrict"
            value={data?.subDistrict || null}
            onChange={(e) => handleDropdownChange(e, "subDistrict")}
            options={dropdownOptions.subDistricts}
            error={errors?.subDistrict}
          />

          <Input
            onChange={handleInputChange}
            value={data?.location || ""}
            type="text"
            id="location"
            name="location"
            label="Location Display Label (optional)"
            placeholder="Auto-filled from region if left blank"
            error={errors?.location}
          />

          <div className="flex flex-col gap-2.5 pt-1">
            <label className="inline-flex items-center gap-2 text-sm font-medium text-ink cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(data?.isBreaking)}
                onChange={(e) =>
                  setData((prev) => ({ ...prev, isBreaking: e.target.checked }))
                }
                className="h-4 w-4 rounded border-rule text-brand focus:ring-brand"
              />
              Mark as Breaking News
            </label>
            <label className="inline-flex items-center gap-2 text-sm font-medium text-ink cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(data?.isFeatured)}
                onChange={(e) =>
                  setData((prev) => ({ ...prev, isFeatured: e.target.checked }))
                }
                className="h-4 w-4 rounded border-rule text-brand focus:ring-brand"
              />
              Feature on Homepage Hero
            </label>
          </div>

          <Input
            onChange={handleInputChange}
            value={data?.publish_date || ""}
            id="publish_date"
            name="publish_date"
            label="Publish Date"
            type="date"
            error={errors?.publish_date}
          />
        </div>
      </div>
    </form>
  );
}
