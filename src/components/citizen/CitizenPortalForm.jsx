"use client";
import React, { useState } from "react";
import Link from "next/link";
import { CheckCircle2, AlertCircle, Upload, ShieldCheck, Loader2 } from "lucide-react";
import Container from "@/components/ui/Container";
import { submitCitizenForm } from "@/utils/services/citizen.services";
import {
  CITIZEN_ISSUE_CATEGORIES,
  JALNA_TALUKAS,
} from "@/utils/constants/jalna.constant";

const LANGUAGES = ["Marathi (मराठी)", "Hindi (हिंदी)", "English"];
const REPORTER_BEATS = [
  "Politics & Administration",
  "Agriculture & Farmers",
  "Crime & Police",
  "Education & Youth",
  "Health & Civic Issues",
  "Sports & Culture",
];

export default function CitizenPortalForm({
  submissionType,
  badge,
  title,
  subtitle,
  guidelines = [],
}) {
  const [fullName, setFullName] = useState("");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const [district, setDistrict] = useState("Jalna");
  const [taluka, setTaluka] = useState("Jalna");
  const [village, setVillage] = useState("");
  const [headline, setHeadline] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Local News");
  const [issueCategory, setIssueCategory] = useState("road_damage");
  const [incidentDate, setIncidentDate] = useState("");
  const [sourceInfo, setSourceInfo] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [languagesKnown, setLanguagesKnown] = useState(["Marathi (मराठी)"]);
  const [areasOfInterest, setAreasOfInterest] = useState(["Agriculture & Farmers"]);
  const [experience, setExperience] = useState("");
  const [bio, setBio] = useState("");
  const [file, setFile] = useState(null);
  const [consentAccepted, setConsentAccepted] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [receipt, setReceipt] = useState(null);

  const toggleItem = (list, setList, value) => {
    setList((prev) =>
      prev.includes(value) ? prev.filter((item) => item !== value) : [...prev, value]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!consentAccepted) {
      setError("Please accept the accuracy and editorial verification declaration.");
      return;
    }

    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append("submissionType", submissionType);
      fd.append("fullName", fullName.trim());
      fd.append("mobile", mobile.trim());
      if (email.trim()) fd.append("email", email.trim());
      fd.append("district", district.trim() || "Jalna");
      fd.append("taluka", taluka);
      if (village.trim()) fd.append("village", village.trim());
      fd.append("consentAccepted", "true");

      if (submissionType === "reporter_application") {
        fd.append("languagesKnown", JSON.stringify(languagesKnown));
        fd.append("areasOfInterest", JSON.stringify(areasOfInterest));
        fd.append("experience", experience.trim());
        fd.append("bio", bio.trim());
      } else {
        fd.append("headline", headline.trim());
        fd.append("description", description.trim());
        fd.append("category", category);
        if (submissionType === "public_issue") {
          fd.append("issueCategory", issueCategory);
        }
        if (incidentDate) fd.append("incidentDate", incidentDate);
        if (sourceInfo.trim()) fd.append("sourceInfo", sourceInfo.trim());
        fd.append("isAnonymous", String(isAnonymous));
      }

      if (file) {
        fd.append("image", file);
      }

      const res = await submitCitizenForm(fd);
      setReceipt(res?.data?.data || { referenceNumber: "PENDING", status: "pending" });
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          "Could not submit your request. Please check your details and try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="py-10 sm:py-14">
      <Container className="max-w-4xl">
        <div className="mb-8">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-brand/30 bg-brand/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-brand">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            {badge}
          </span>
          <h1 className="mt-3 font-serif text-3xl font-bold text-ink sm:text-4xl">
            {title}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-ink-secondary sm:text-base">
            {subtitle}
          </p>
        </div>

        {receipt ? (
          <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-8 text-center shadow-editorial">
            <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-500" />
            <h2 className="mt-4 font-serif text-2xl font-bold text-ink">
              Submission Received (Pending Verification)
            </h2>
            <p className="mt-2 text-sm text-ink-secondary">
              Thank you! Your submission has been queued for our editorial desk. Keep your reference number for follow-up:
            </p>
            <div className="mx-auto mt-5 inline-block rounded-xl border border-rule bg-paper-card px-6 py-3">
              <span className="text-xs uppercase tracking-wider text-ink-muted">
                Reference Number
              </span>
              <p className="mt-0.5 font-mono text-xl font-bold text-brand">
                {receipt.referenceNumber}
              </p>
            </div>
            <p className="mt-4 text-xs text-ink-muted">
              Note: Personal mobile numbers and emails are kept strictly confidential and are never published.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                href="/"
                className="rounded-md bg-brand px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-hover"
              >
                Return to Home
              </Link>
              <button
                type="button"
                onClick={() => {
                  setReceipt(null);
                  setHeadline("");
                  setDescription("");
                  setFile(null);
                  setConsentAccepted(false);
                }}
                className="rounded-md border border-rule bg-paper-card px-5 py-2.5 text-sm font-semibold text-ink hover:border-brand"
              >
                Submit Another
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <form
              onSubmit={handleSubmit}
              className="space-y-5 rounded-2xl border border-rule bg-paper-card p-6 shadow-editorial sm:p-8 lg:col-span-8"
            >
              {error && (
                <div className="flex items-start gap-2.5 rounded-xl border border-red-500/30 bg-red-500/10 p-3.5 text-sm text-red-600 dark:text-red-400">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="तुमचे पूर्ण नाव"
                    className="w-full rounded-lg border border-rule bg-paper px-3.5 py-2.5 text-sm text-ink focus:border-brand focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                    Mobile Number (Confidential) *
                  </label>
                  <input
                    type="tel"
                    required
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    placeholder="10-digit mobile number"
                    className="w-full rounded-lg border border-rule bg-paper px-3.5 py-2.5 text-sm text-ink focus:border-brand focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                    District
                  </label>
                  <input
                    type="text"
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    className="w-full rounded-lg border border-rule bg-paper px-3.5 py-2.5 text-sm text-ink focus:border-brand focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                    Taluka *
                  </label>
                  <select
                    value={taluka}
                    onChange={(e) => setTaluka(e.target.value)}
                    className="w-full rounded-lg border border-rule bg-paper px-3.5 py-2.5 text-sm text-ink focus:border-brand focus:outline-none"
                  >
                    {JALNA_TALUKAS.map((t) => (
                      <option key={t.slug} value={t.nameEn}>
                        {t.nameMr} ({t.nameEn})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                    Village / Ward
                  </label>
                  <input
                    type="text"
                    value={village}
                    onChange={(e) => setVillage(e.target.value)}
                    placeholder="गाव / प्रभाग"
                    className="w-full rounded-lg border border-rule bg-paper px-3.5 py-2.5 text-sm text-ink focus:border-brand focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                  Email (Optional)
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-lg border border-rule bg-paper px-3.5 py-2.5 text-sm text-ink focus:border-brand focus:outline-none"
                />
              </div>

              {submissionType === "reporter_application" ? (
                <>
                  <div>
                    <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                      Languages Known
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {LANGUAGES.map((l) => (
                        <button
                          key={l}
                          type="button"
                          onClick={() => toggleItem(languagesKnown, setLanguagesKnown, l)}
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${
                            languagesKnown.includes(l)
                              ? "bg-brand text-white"
                              : "border border-rule bg-paper text-ink-secondary"
                          }`}
                        >
                          {l}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                      Areas of Interest / Beats
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {REPORTER_BEATS.map((beat) => (
                        <button
                          key={beat}
                          type="button"
                          onClick={() => toggleItem(areasOfInterest, setAreasOfInterest, beat)}
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${
                            areasOfInterest.includes(beat)
                              ? "bg-brand text-white"
                              : "border border-rule bg-paper text-ink-secondary"
                          }`}
                        >
                          {beat}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                      Previous Journalism / Writing Experience
                    </label>
                    <textarea
                      rows={3}
                      value={experience}
                      onChange={(e) => setExperience(e.target.value)}
                      placeholder="तुमचा पूर्वीचा अनुभव असल्यास नमूद करा..."
                      className="w-full rounded-lg border border-rule bg-paper px-3.5 py-2.5 text-sm text-ink focus:border-brand focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                      Short Introduction *
                    </label>
                    <textarea
                      rows={3}
                      required
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                      placeholder="तुमच्याबद्दल थोडक्यात माहिती..."
                      className="w-full rounded-lg border border-rule bg-paper px-3.5 py-2.5 text-sm text-ink focus:border-brand focus:outline-none"
                    />
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                      {submissionType === "public_issue"
                        ? "Issue Title / Headline *"
                        : "News Headline / Story Title *"}
                    </label>
                    <input
                      type="text"
                      required
                      minLength={5}
                      value={headline}
                      onChange={(e) => setHeadline(e.target.value)}
                      placeholder="बातमीचे किंवा समस्येचे शीर्षक"
                      className="w-full rounded-lg border border-rule bg-paper px-3.5 py-2.5 text-sm text-ink focus:border-brand focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {submissionType === "public_issue" ? (
                      <div>
                        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                          Civic Issue Category *
                        </label>
                        <select
                          value={issueCategory}
                          onChange={(e) => setIssueCategory(e.target.value)}
                          className="w-full rounded-lg border border-rule bg-paper px-3.5 py-2.5 text-sm text-ink focus:border-brand focus:outline-none"
                        >
                          {CITIZEN_ISSUE_CATEGORIES.map((c) => (
                            <option key={c.value} value={c.value}>
                              {c.labelMr} ({c.labelEn})
                            </option>
                          ))}
                        </select>
                      </div>
                    ) : (
                      <div>
                        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                          News Category
                        </label>
                        <select
                          value={category}
                          onChange={(e) => setCategory(e.target.value)}
                          className="w-full rounded-lg border border-rule bg-paper px-3.5 py-2.5 text-sm text-ink focus:border-brand focus:outline-none"
                        >
                          <option value="Local News">Local News</option>
                          <option value="Politics">Politics &amp; Administration</option>
                          <option value="Agriculture">Agriculture &amp; Farmers</option>
                          <option value="Education">Education &amp; Employment</option>
                          <option value="Health">Health &amp; Civic</option>
                          <option value="Crime">Crime &amp; Safety</option>
                        </select>
                      </div>
                    )}

                    <div>
                      <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                        Incident Date
                      </label>
                      <input
                        type="date"
                        value={incidentDate}
                        onChange={(e) => setIncidentDate(e.target.value)}
                        className="w-full rounded-lg border border-rule bg-paper px-3.5 py-2.5 text-sm text-ink focus:border-brand focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                      Detailed Description *
                    </label>
                    <textarea
                      rows={5}
                      required
                      minLength={20}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="सविस्तर माहिती, ठिकाण आणि घडलेला प्रकार लिहा..."
                      className="w-full rounded-lg border border-rule bg-paper px-3.5 py-2.5 text-sm text-ink focus:border-brand focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                      Source / Supporting Info (Optional)
                    </label>
                    <input
                      type="text"
                      value={sourceInfo}
                      onChange={(e) => setSourceInfo(e.target.value)}
                      placeholder="संदर्भ किंवा संबंधित विभागाची माहिती"
                      className="w-full rounded-lg border border-rule bg-paper px-3.5 py-2.5 text-sm text-ink focus:border-brand focus:outline-none"
                    />
                  </div>

                  {submissionType === "citizen_story" && (
                    <label className="flex items-center gap-2.5 text-xs text-ink-secondary">
                      <input
                        type="checkbox"
                        checked={isAnonymous}
                        onChange={(e) => setIsAnonymous(e.target.checked)}
                        className="h-4 w-4 rounded border-rule accent-brand"
                      />
                      Request name confidentiality (editorial verification still requires your contact info)
                    </label>
                  )}
                </>
              )}

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                  {submissionType === "reporter_application"
                    ? "Profile Photograph (Optional, JPG/PNG/WebP max 2MB)"
                    : "Upload Photo / Video Evidence (Optional, max 2MB)"}
                </label>
                <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-rule bg-paper px-4 py-3 text-xs text-ink-secondary hover:border-brand">
                  <Upload className="h-4 w-4 text-brand" />
                  <span>{file ? file.name : "Choose image or short video file..."}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,video/mp4"
                    className="hidden"
                    onChange={(e) => setFile(e.target.files?.[0] || null)}
                  />
                </label>
              </div>

              <label className="flex items-start gap-2.5 rounded-xl border border-rule bg-paper p-3.5 text-xs leading-relaxed text-ink-secondary">
                <input
                  type="checkbox"
                  checked={consentAccepted}
                  onChange={(e) => setConsentAccepted(e.target.checked)}
                  className="mt-0.5 h-4 w-4 shrink-0 rounded border-rule accent-brand"
                />
                <span>
                  I declare that the information submitted is accurate to the best of my knowledge, contains no defamatory or fabricated claims, and I agree to Jalna Lokjyot&apos;s editorial verification &amp; privacy policy.
                </span>
              </label>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-brand px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-brand-hover disabled:opacity-60"
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                {submitting ? "Submitting..." : "Submit for Editorial Review"}
              </button>
            </form>

            <aside className="space-y-4 lg:col-span-4">
              <div className="rounded-2xl border border-rule bg-paper-card p-6 shadow-editorial">
                <h2 className="font-serif text-lg font-bold text-ink">
                  Editorial Guidelines
                </h2>
                <ul className="mt-3 space-y-2.5 text-xs leading-relaxed text-ink-secondary">
                  {guidelines.map((g, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand" />
                      <span>{g}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </aside>
          </div>
        )}
      </Container>
    </section>
  );
}
