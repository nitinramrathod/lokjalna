import React from "react";
import Link from "next/link";
import Image from "next/image";
import Container from "@/components/ui/Container";
import navigationLinks from "@/utils/constants/navigation-links.constant";
import logoWhite from "@/assets/images/full-logo-white.svg";
import {
  facebook_icon,
  instagram_icon,
  whatsapp_icon,
  x_icon,
} from "@/assets/icons/social-media.icon";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t-2 border-brand bg-[#14161B] text-zinc-300">
      <Container className="py-12 lg:py-14">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          {/* Brand Column */}
          <div className="space-y-4 md:col-span-5">
            <Link href="/" className="inline-block">
              <Image
                src={logoWhite}
                alt="जालना लोकज्योत"
                className="h-10 w-auto"
              />
            </Link>
            <p className="max-w-sm text-sm leading-relaxed text-zinc-400">
              जालना लोकज्योत —{" "}
              <span className="font-semibold text-red-400">
                सत्याची ज्योत, जालन्याचा आवाज!
              </span>{" "}
              स्वतंत्र, पारदर्शक आणि लोकहितासाठी कार्य करणारे मराठी व इंग्रजी डिजिटल वृत्तपत्र.
            </p>
            <div className="flex items-center gap-2.5 pt-1">
              {[
                { label: "X (Twitter)", icon: x_icon, href: "https://x.com" },
                { label: "Facebook", icon: facebook_icon, href: "https://facebook.com" },
                { label: "Instagram", icon: instagram_icon, href: "https://instagram.com" },
                { label: "WhatsApp", icon: whatsapp_icon, href: "https://whatsapp.com" },
              ].map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.label}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-zinc-800 bg-zinc-900 text-zinc-300 transition-colors hover:border-brand hover:bg-brand hover:text-white [&_svg]:h-4 [&_svg]:w-4 [&_svg]:fill-current"
                >
                  {social.icon}
                </a>
              ))}
            </div>
          </div>

          {/* Two-Column Navigation */}
          <div className="md:col-span-4">
            <h3 className="mb-4 border-b border-zinc-800 pb-2 text-xs font-bold uppercase tracking-wider text-white">
              Navigation
            </h3>
            <ul className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
              {navigationLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="inline-flex items-center gap-1.5 font-medium text-zinc-300 transition-colors hover:text-red-400"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-brand" aria-hidden="true" />
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Newsroom CTA */}
          <div className="md:col-span-3">
            <div className="rounded-xl border border-zinc-700/80 bg-[#1C1F26] p-5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-white">
                Citizen Journalism
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-zinc-400">
                जालना जिल्ह्यातील तुमच्या गावाची बातमी पाठवा, नागरी समस्या नोंदवा किंवा आमच्यासोबत पत्रकार म्हणून काम करा.
              </p>
              <div className="mt-4 flex flex-col gap-2">
                <Link
                  href="/submit-story"
                  className="inline-flex w-full items-center justify-center rounded-md bg-brand px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-brand-hover"
                >
                  Submit Your Story
                </Link>
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    href="/report-public-issue"
                    className="inline-flex items-center justify-center rounded-md border border-zinc-700 px-2.5 py-2 text-[11px] font-semibold text-zinc-200 transition-colors hover:border-brand hover:text-white"
                  >
                    Report Issue
                  </Link>
                  <Link
                    href="/join-as-reporter"
                    className="inline-flex items-center justify-center rounded-md border border-zinc-700 px-2.5 py-2 text-[11px] font-semibold text-zinc-200 transition-colors hover:border-brand hover:text-white"
                  >
                    Join Reporter
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-zinc-800/80 pt-6 text-xs text-zinc-500 sm:flex-row">
          <p>© {currentYear} जालना लोकज्योत (Jalna Lokjyot). All rights reserved.</p>
          <div className="flex flex-wrap items-center justify-center gap-5">
            <Link href="/about-us" className="transition-colors hover:text-zinc-300">
              Editorial &amp; Fact-Check Policy
            </Link>
            <Link href="/rss.xml" className="transition-colors hover:text-zinc-300">
              RSS Feed
            </Link>
            <Link href="/our-writers" className="transition-colors hover:text-zinc-300">
              Our Writers
            </Link>
            <Link href="/faq" className="transition-colors hover:text-zinc-300">
              FAQ
            </Link>
            <Link href="/privacy-policy" className="transition-colors hover:text-zinc-300">
              Privacy Policy
            </Link>
            <Link href="/terms-and-conditions" className="transition-colors hover:text-zinc-300">
              Terms &amp; Conditions
            </Link>
            <Link href="/contact-us" className="transition-colors hover:text-zinc-300">
              Contact
            </Link>
          </div>
        </div>
      </Container>
    </footer>
  );
}
