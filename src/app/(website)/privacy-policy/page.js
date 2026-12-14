import React from "react";
import Link from "next/link";
import Container from "@/components/ui/Container";

export const metadata = {
  title: "Privacy Policy | Lokjyot News",
  description:
    "Privacy Policy explaining how Lokjyot News collects, uses, stores, and protects reader data in compliance with applicable Indian laws.",
};

const PUBLISHER_NAME = process.env.NEXT_PUBLIC_PUBLISHER_NAME || "Lokjyot News";
const CONTACT_EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL || "editorial@lokjyot.example";
const GRIEVANCE_OFFICER =
  process.env.NEXT_PUBLIC_GRIEVANCE_OFFICER ||
  "[Grievance Officer Name — Pending Legal Designation]";
const REGISTERED_ADDRESS =
  process.env.NEXT_PUBLIC_REGISTERED_ADDRESS ||
  "[Registered Office Address — Pending Business Verification]";

export default function PrivacyPolicyPage() {
  return (
    <Container className="py-12">
      <article className="max-w-3xl mx-auto">
        <header className="mb-10 pb-6 border-b border-[var(--color-rule)]">
          <span className="text-xs font-semibold uppercase tracking-widest text-brand">
            Legal &amp; Compliance
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold mt-2 mb-3">
            Privacy Policy
          </h1>
          <p className="text-sm text-[var(--color-ink-muted)]">
            Effective Date: December 14, 2026 &middot; Last Updated: December 14, 2026
          </p>
        </header>

        <div className="space-y-8 text-sm sm:text-base leading-relaxed text-[var(--color-ink)]">
          <section>
            <h2 className="font-serif text-xl font-bold mb-2">1. Introduction &amp; Scope</h2>
            <p className="text-[var(--color-ink-muted)]">
              {PUBLISHER_NAME} (&ldquo;we&rdquo;, &ldquo;our&rdquo;, or &ldquo;the Platform&rdquo;)
              is committed to protecting the privacy and personal data of our readers, subscribers,
              contributors, and visitors. This Privacy Policy describes how we collect, process,
              store, and safeguard information when you access our website, reader dashboard, or
              notification services, in accordance with applicable Indian laws including the{" "}
              <strong>Digital Personal Data Protection Act, 2023 (DPDP Act)</strong> and the{" "}
              <strong>Information Technology Act, 2000</strong> (and rules thereunder).
            </p>
          </section>

          <section>
            <h2 className="font-serif text-xl font-bold mb-2">
              2. Information We Collect from Users
            </h2>
            <ul className="list-disc pl-5 space-y-2 text-[var(--color-ink-muted)]">
              <li>
                <strong>Personal &amp; Account Information:</strong> When you register via Google
                OAuth or Email OTP, we collect your name, email address, and optional profile
                details (such as profile photo, bio, and mobile number).
              </li>
              <li>
                <strong>Location &amp; News Preferences:</strong> You may voluntarily select
                preferred States, Districts, Sub-districts, news categories, and topics to
                personalize your regional news feed.
              </li>
              <li>
                <strong>Saved Articles &amp; Reading Activity:</strong> We store your bookmarked
                articles and basic article view counts to maintain your reading list across sessions
                and surface popular stories.
              </li>
              <li>
                <strong>Editorial Submissions &amp; Enquiries:</strong> Information you submit
                through our &ldquo;Post Your News&rdquo; or &ldquo;Contact Us&rdquo; forms (name,
                contact details, and submitted story content).
              </li>
            </ul>
          </section>

          <section>
            <h2 className="font-serif text-xl font-bold mb-2">
              3. Cookies &amp; Tracking Technologies
            </h2>
            <p className="text-[var(--color-ink-muted)]">
              We use strictly necessary HTTP-only session cookies and local browser storage to
              keep you signed in securely, remember your light/dark theme preference, and preserve
              your selected regional filters. We do not sell your personal browsing data to
              third-party data brokers.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-xl font-bold mb-2">
              4. Push Notifications &amp; Explicit Consent
            </h2>
            <p className="text-[var(--color-ink-muted)]">
              Browser push notifications are strictly opt-in. We never send push notifications
              without your explicit browser permission. When you subscribe, we store your browser
              push endpoint, encryption keys, and your chosen regional/category preferences so we
              can deliver relevant breaking news and local updates. You may withdraw consent and
              unsubscribe at any time from your{" "}
              <Link href="/profile" className="text-brand underline">
                Reader Profile Dashboard
              </Link>{" "}
              or your browser&apos;s site settings.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-xl font-bold mb-2">
              5. Third-Party Services &amp; Integrations
            </h2>
            <p className="text-[var(--color-ink-muted)]">
              We rely on trusted infrastructure providers strictly to operate the platform: Google
              Identity Services (when you choose Google Sign-In), SMTP email delivery providers (for
              one-time verification codes and password resets), and cloud media storage (for news
              and avatar images). Each provider processes data only as required to deliver their
              respective service.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-xl font-bold mb-2">
              6. Data Storage, Security &amp; Retention
            </h2>
            <p className="text-[var(--color-ink-muted)]">
              Passwords and one-time verification codes (OTPs) are never stored in plaintext;
              passwords are salted and hashed using bcrypt, and OTPs are cryptographically hashed
              with short expiration windows. We retain your account data for as long as your
              account remains active or as required by applicable law.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-xl font-bold mb-2">
              7. Your Rights &amp; Account Deletion
            </h2>
            <p className="text-[var(--color-ink-muted)]">
              Under the DPDP Act, 2023, you have the right to access, correct, update, or request
              erasure of your personal data, and to withdraw consent for notifications. You can
              update your profile and preferences or permanently delete your account and associated
              bookmarks directly from your{" "}
              <Link href="/profile" className="text-brand underline">
                Reader Dashboard
              </Link>
              .
            </p>
          </section>

          <section className="p-5 rounded-xl bg-[var(--color-paper-subtle)] border border-[var(--color-rule)]">
            <h2 className="font-serif text-xl font-bold mb-2">
              8. Contact Information &amp; Grievance Redressal
            </h2>
            <p className="text-[var(--color-ink-muted)] mb-2">
              In accordance with the Information Technology (Intermediary Guidelines and Digital
              Media Ethics Code) Rules, 2021, grievances or privacy inquiries may be addressed to:
            </p>
            <ul className="space-y-1 text-[var(--color-ink-muted)]">
              <li>
                <strong>Grievance Officer:</strong> {GRIEVANCE_OFFICER}
              </li>
              <li>
                <strong>Email:</strong> {CONTACT_EMAIL}
              </li>
              <li>
                <strong>Address:</strong> {REGISTERED_ADDRESS}
              </li>
            </ul>
            <p className="text-xs text-[var(--color-ink-muted)] mt-3 italic">
              Note: Entity registration details, designated Grievance Officer name, and physical
              office address marked above should be verified and updated via environment
              configuration before production launch.
            </p>
          </section>
        </div>
      </article>
    </Container>
  );
}
