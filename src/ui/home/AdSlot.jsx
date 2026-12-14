import React from "react";
import Link from "next/link";
import Container from "@/components/ui/Container";

export default function AdSlot({ label = "Sponsored Placement", className = "" }) {
  return (
    <div className={`py-6 bg-paper ${className}`}>
      <Container>
        <div className="rounded-xl border border-dashed border-rule bg-paper-subtle/70 px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-ink-muted block">
              Advertisement &middot; {label}
            </span>
            <p className="font-serif text-base sm:text-lg font-semibold text-ink mt-0.5">
              Reach engaged regional readers across Maharashtra
            </p>
          </div>
          <Link
            href="/contact-us"
            className="px-4 py-2 rounded-lg border border-rule bg-paper-card hover:border-brand text-xs font-semibold text-ink transition-colors shrink-0"
          >
            Advertise With Us
          </Link>
        </div>
      </Container>
    </div>
  );
}
