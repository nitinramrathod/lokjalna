import React from "react";
import Link from "next/link";
import { Megaphone, Send } from "lucide-react";
import Container from "@/components/ui/Container";

export default function PostNewsBanner() {
  return (
    <section className="py-10 bg-paper border-t border-rule">
      <Container>
        <div className="rounded-2xl bg-gradient-to-r from-[#181A20] via-[#221619] to-[#2C1215] text-white p-6 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 border border-zinc-800">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand/20 text-red-300 text-xs font-semibold uppercase tracking-wider mb-3">
              <Megaphone className="w-3.5 h-3.5" />
              Citizen Journalism
            </div>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold">
              Post Your News &amp; Local Stories
            </h2>
            <p className="text-zinc-300 text-sm sm:text-base mt-2 leading-relaxed">
              Have a verified civic issue, community event, or breaking local report from your
              district or taluka? Submit it to our newsroom for editorial review and publication.
            </p>
          </div>
          <Link
            href="/contact-us"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-brand hover:bg-brand-hover text-white font-semibold text-sm transition-colors shrink-0"
          >
            <Send className="w-4 h-4" />
            Submit a Story
          </Link>
        </div>
      </Container>
    </section>
  );
}
