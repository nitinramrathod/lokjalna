"use client";
import React, { useState } from "react";
import { Check, Link2, Share2 } from "lucide-react";
import {
  facebook_icon,
  whatsapp_icon,
  x_icon,
} from "@/assets/icons/social-media.icon";

export default function ShareBar({ title, url }) {
  const [copied, setCopied] = useState(false);

  const shareUrl =
    url || (typeof window !== "undefined" ? window.location.href : "");

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored
    }
  };

  const encodedUrl = encodeURIComponent(shareUrl);
  const encodedTitle = encodeURIComponent(title || "");

  return (
    <div className="flex shrink-0 flex-nowrap items-center gap-2">
      <span className="mr-1 inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-xs font-semibold uppercase tracking-wider text-ink-muted">
        <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
        Share
      </span>
      <a
        href={`https://api.whatsapp.com/send?text=${encodedTitle}%20${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Share on WhatsApp"
        title="Share on WhatsApp"
        className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-rule bg-paper-card text-ink-secondary transition-colors hover:border-emerald-500 hover:text-emerald-600 [&_svg]:h-3.5 [&_svg]:w-3.5 [&_svg]:fill-current"
      >
        {whatsapp_icon}
      </a>
      <a
        href={`https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Share on X"
        title="Share on X"
        className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-rule bg-paper-card text-ink-secondary transition-colors hover:border-ink hover:text-ink [&_svg]:h-3.5 [&_svg]:w-3.5 [&_svg]:fill-current"
      >
        {x_icon}
      </a>
      <a
        href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Share on Facebook"
        title="Share on Facebook"
        className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-rule bg-paper-card text-ink-secondary transition-colors hover:border-blue-600 hover:text-blue-600 [&_svg]:h-3.5 [&_svg]:w-3.5 [&_svg]:fill-current"
      >
        {facebook_icon}
      </a>
      <button
        type="button"
        onClick={handleCopy}
        aria-label="Copy article link"
        className="inline-flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md border border-rule bg-paper-card px-2.5 text-xs font-medium text-ink-secondary transition-colors hover:border-brand hover:text-brand"
      >
        {copied ? (
          <>
            <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
            <span>Copied</span>
          </>
        ) : (
          <>
            <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Copy link</span>
          </>
        )}
      </button>
    </div>
  );
}
