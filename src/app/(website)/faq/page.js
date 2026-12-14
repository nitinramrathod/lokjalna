import React from "react";
import Link from "next/link";
import { ArrowRight, MessageSquare } from "lucide-react";
import Container from "@/components/ui/Container";
import FaqAccordion from "@/ui/faq/FaqAccordion";
import { getPublishedFaqs } from "@/utils/services/faq.services";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://jalnalokjyot.vercel.app";

export const metadata = {
  title: "Frequently Asked Questions | Lokjyot News",
  description:
    "Find answers to common questions about reader accounts, regional news personalization, push notifications, and editorial submissions on Lokjyot News.",
  alternates: {
    canonical: `${SITE_URL}/faq`,
  },
  openGraph: {
    title: "Frequently Asked Questions | जालना लोकज्योत",
    description:
      "Answers about reader accounts, regional news personalization, push alerts, and story submissions.",
    url: `${SITE_URL}/faq`,
    type: "website",
  },
};

export const dynamic = "force-dynamic";

export default async function FaqPage() {
  const res = await getPublishedFaqs();
  const faqs = res?.data || [];

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };

  return (
    <Container className="py-12 sm:py-16">
      <div className="max-w-3xl mx-auto">
        <header className="mb-10 text-center">
          <span className="inline-block px-3.5 py-1 rounded-full bg-brand/10 text-brand text-xs font-bold uppercase tracking-widest mb-3">
            Help &amp; Support Center
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-ink mb-3">
            Frequently Asked Questions
          </h1>
          <p className="text-ink-muted text-sm sm:text-base max-w-xl mx-auto leading-relaxed">
            Everything you need to know about reading, personalizing regional news, push
            notifications, and contributing to जालना लोकज्योत.
          </p>
        </header>

        <FaqAccordion faqs={faqs} />

        <div className="mt-14 p-6 sm:p-8 rounded-2xl bg-paper-card border border-rule shadow-editorial flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-brand/10 text-brand flex items-center justify-center shrink-0">
              <MessageSquare className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-serif text-lg font-bold text-ink">
                Still have questions?
              </h2>
              <p className="text-sm text-ink-muted mt-0.5">
                Reach out to our newsroom and reader support team directly.
              </p>
            </div>
          </div>
          <Link
            href="/contact-us"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand hover:bg-brand-hover text-white text-sm font-semibold shrink-0 transition-colors"
          >
            Contact Us
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {faqs.length > 0 && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
        />
      )}
    </Container>
  );
}
