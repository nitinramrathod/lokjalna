import React from "react";
import Link from "next/link";
import Container from "@/components/ui/Container";

export const metadata = {
  title: "Terms & Conditions | Lokjyot News",
  description:
    "Terms and Conditions governing access to and use of Lokjyot News, reader accounts, user submissions, and editorial content.",
};

const PUBLISHER_NAME = process.env.NEXT_PUBLIC_PUBLISHER_NAME || "Lokjyot News";
const CONTACT_EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL || "editorial@lokjyot.example";
const JURISDICTION =
  process.env.NEXT_PUBLIC_LEGAL_JURISDICTION || "Jalna, Maharashtra, India";

export default function TermsAndConditionsPage() {
  return (
    <Container className="py-12">
      <article className="max-w-3xl mx-auto">
        <header className="mb-10 pb-6 border-b border-[var(--color-rule)]">
          <span className="text-xs font-semibold uppercase tracking-widest text-brand">
            Legal &amp; Compliance
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold mt-2 mb-3">
            Terms &amp; Conditions
          </h1>
          <p className="text-sm text-[var(--color-ink-muted)]">
            Effective Date: December 14, 2026 &middot; Last Updated: December 14, 2026
          </p>
        </header>

        <div className="space-y-8 text-sm sm:text-base leading-relaxed text-[var(--color-ink)]">
          <section>
            <h2 className="font-serif text-xl font-bold mb-2">
              1. Acceptance of Terms &amp; Eligibility
            </h2>
            <p className="text-[var(--color-ink-muted)]">
              By accessing or using {PUBLISHER_NAME}, you agree to be bound by these Terms &amp;
              Conditions and our{" "}
              <Link href="/privacy-policy" className="text-brand underline">
                Privacy Policy
              </Link>
              . You must be at least 18 years of age (or have verifiable parental/guardian
              consent) to register an account or submit content.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-xl font-bold mb-2">
              2. Account Registration &amp; Security
            </h2>
            <p className="text-[var(--color-ink-muted)]">
              Public registration grants a Reader account. You are responsible for maintaining
              the confidentiality of your login credentials and OTP codes and for all activity
              under your account. Staff roles (Writer, Editor, Admin) are strictly assigned by
              authorized platform administrators.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-xl font-bold mb-2">3. Acceptable Use</h2>
            <p className="text-[var(--color-ink-muted)]">
              You agree not to misuse the platform, attempt unauthorized access to editorial or
              administrative APIs, scrape content in bulk without permission, distribute malware,
              or engage in automated abuse or rate-limit circumvention.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-xl font-bold mb-2">
              4. User-Generated Content &amp; News Submissions
            </h2>
            <p className="text-[var(--color-ink-muted)]">
              When you submit news tips, local reports, or enquiries, you represent that the
              information is truthful to the best of your knowledge, does not infringe third-party
              rights, and complies with Indian laws (including defamation, hate speech, and public
              order provisions). Submission does not guarantee publication; all reader-submitted
              content undergoes editorial review and verification.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-xl font-bold mb-2">
              5. Copyright &amp; Intellectual Property
            </h2>
            <p className="text-[var(--color-ink-muted)]">
              All original articles, headlines, graphics, logos, audio features, and layout designs
              published on {PUBLISHER_NAME} are protected by applicable copyright and intellectual
              property laws. Personal, non-commercial sharing via provided share links is
              encouraged with proper attribution.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-xl font-bold mb-2">
              6. Editorial Rights &amp; Content Moderation
            </h2>
            <p className="text-[var(--color-ink-muted)]">
              Our editorial team reserves the sole discretion to edit, fact-check, approve, reject,
              update, or remove any article or submission to maintain journalistic standards and
              legal compliance.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-xl font-bold mb-2">
              7. Third-Party Links &amp; Sponsored Content
            </h2>
            <p className="text-[var(--color-ink-muted)]">
              Articles or designated advertisement slots may reference third-party websites or
              services. We clearly distinguish editorial reporting from sponsored or advertising
              placements and are not responsible for the content or practices of external sites.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-xl font-bold mb-2">8. Limitation of Liability</h2>
            <p className="text-[var(--color-ink-muted)]">
              While we strive for accurate and timely journalism, {PUBLISHER_NAME} is provided on
              an &ldquo;as-is&rdquo; and &ldquo;as-available&rdquo; basis. To the fullest extent
              permitted by law, we disclaim liability for indirect or consequential damages arising
              from reliance on published content or temporary service interruptions.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-xl font-bold mb-2">
              9. Account Suspension, Termination &amp; Policy Changes
            </h2>
            <p className="text-[var(--color-ink-muted)]">
              We may suspend or terminate accounts that violate these Terms or applicable law. We
              may update these Terms periodically; continued use of the platform after updates
              constitutes acceptance of the revised Terms.
            </p>
          </section>

          <section className="p-5 rounded-xl bg-[var(--color-paper-subtle)] border border-[var(--color-rule)]">
            <h2 className="font-serif text-xl font-bold mb-2">
              10. Governing Law &amp; Jurisdiction
            </h2>
            <p className="text-[var(--color-ink-muted)]">
              These Terms &amp; Conditions are governed by the laws of India. Subject to
              applicable statutory rights, courts in <strong>{JURISDICTION}</strong> shall have
              exclusive jurisdiction over disputes arising out of or relating to the platform. For
              legal notices, contact {CONTACT_EMAIL}.
            </p>
          </section>
        </div>
      </article>
    </Container>
  );
}
