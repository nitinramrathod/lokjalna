import React from "react";
import Link from "next/link";
import Container from "@/components/ui/Container";
import FaqAccordion from "@/ui/faq/FaqAccordion";
import { getPublishedFaqs } from "@/utils/services/faq.services";

export const metadata = {
  title: "Frequently Asked Questions | Lokjyot News",
  description:
    "Find answers to common questions about reader accounts, regional news personalization, push notifications, and editorial submissions.",
};

export const dynamic = "force-dynamic";

export default async function FaqPage() {
  const res = await getPublishedFaqs();
  const faqs = res?.data || [];

  return (
    <Container className="py-12">
      <div className="max-w-3xl mx-auto">
        <div className="mb-10 text-center">
          <span className="inline-block px-3 py-1 rounded-full bg-brand/10 text-brand text-xs font-semibold uppercase tracking-wider mb-3">
            Help Center
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold mb-3">
            Frequently Asked Questions
          </h1>
          <p className="text-[var(--color-ink-muted)] text-sm sm:text-base">
            Everything you need to know about reading, personalizing, and contributing to
            Lokjyot News.
          </p>
        </div>

        <FaqAccordion faqs={faqs} />

        <div className="mt-12 p-6 rounded-2xl bg-[var(--color-paper-subtle)] border border-[var(--color-rule)] flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h3 className="font-serif text-lg font-bold">Still have questions?</h3>
            <p className="text-sm text-[var(--color-ink-muted)]">
              Reach out to our newsroom and reader support team.
            </p>
          </div>
          <Link
            href="/contact-us"
            className="px-5 py-2.5 rounded-lg bg-brand hover:bg-brand-hover text-white text-sm font-semibold shrink-0"
          >
            Contact Us
          </Link>
        </div>
      </div>
    </Container>
  );
}
