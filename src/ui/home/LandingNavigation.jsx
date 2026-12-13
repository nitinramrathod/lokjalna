import React from "react";
import Link from "next/link";
import Image from "next/image";
import Container from "@/components/ui/Container";

const navigationItems = [
  {
    name: "Politics & Governance",
    shortName: "Politics",
    description: "Elections, policies, and civic administration.",
    image: "/images/homepage/politics.webp",
    href: "/search?query=politics",
  },
  {
    name: "Business & Finance",
    shortName: "Business",
    description: "Markets, agriculture economy, and trade.",
    image: "/images/homepage/finance.png",
    href: "/search?query=business",
  },
  {
    name: "Sports",
    shortName: "Sports",
    description: "Games, scores, local athletes, and events.",
    image: "/images/homepage/sport.png",
    href: "/search?query=sport",
  },
  {
    name: "Technology & Science",
    shortName: "Tech & Science",
    description: "Innovations, digital trends, and discoveries.",
    image: "/images/homepage/technology.png",
    href: "/search?query=technology",
  },
];

export default function LandingNavigation() {
  return (
    <section aria-label="Topic highlights" className="border-b border-rule bg-paper-card py-2.5 md:py-5">
      <Container>
        {/* Mobile: Compact horizontal scrollable pill strip so Lead Story stays above the fold */}
        <div className="flex items-center gap-2 overflow-x-auto pb-0.5 md:hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {navigationItems.map((item) => (
            <Link
              key={item.name}
              href={item.href}
              className="inline-flex shrink-0 items-center gap-2 rounded-full border border-rule bg-paper py-1.5 pl-1.5 pr-3 text-xs font-semibold text-ink transition-colors active:border-brand active:text-brand"
            >
              <span className="relative h-6 w-6 shrink-0 overflow-hidden rounded-full bg-paper-subtle">
                <Image
                  src={item.image}
                  alt={item.shortName}
                  fill
                  sizes="24px"
                  className="object-cover"
                />
              </span>
              <span className="whitespace-nowrap">{item.shortName}</span>
            </Link>
          ))}
        </div>

        {/* Tablet & Desktop: Editorial topic cards */}
        <div className="hidden gap-3 md:grid md:grid-cols-2 lg:grid-cols-4">
          {navigationItems.map((item) => (
            <Link
              key={item.name}
              href={item.href}
              className="group flex items-center gap-3.5 rounded-lg border border-rule/80 bg-paper p-3 transition-all duration-150 hover:border-brand/40 hover:bg-paper-card hover:shadow-editorial"
            >
              <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-md bg-paper-subtle">
                <Image
                  src={item.image}
                  alt={item.name}
                  fill
                  sizes="56px"
                  className="object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </div>
              <div className="min-w-0">
                <h3 className="truncate font-serif text-sm font-bold text-ink transition-colors group-hover:text-brand">
                  {item.name}
                </h3>
                <p className="mt-0.5 line-clamp-2 text-xs leading-snug text-ink-muted">
                  {item.description}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </Container>
    </section>
  );
}
