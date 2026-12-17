import React from "react";
import Link from "next/link";
import Image from "next/image";
import Container from "@/components/ui/Container";
import { getArticleUrl } from "@/components/news/NewsCard";

export default function CategoryShowcaseSection({ categoryGroups = [] }) {
  if (!categoryGroups || categoryGroups.length === 0) return null;

  return (
    <section className="py-12 bg-paper-card border-t border-rule">
      <Container>
        <div className="mb-8 border-b border-rule pb-4">
          <span className="text-xs font-bold uppercase tracking-widest text-brand">
            Editorial Desks
          </span>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-ink mt-1">
            News by Category
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {categoryGroups.map(({ category, items }) => (
            <div
              key={category._id || category.name}
              className="rounded-2xl border border-rule bg-paper p-5 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between border-b border-rule pb-2.5 mb-4">
                  <h3 className="font-serif text-lg font-bold text-ink">
                    {category.name}
                  </h3>
                  <Link
                    href={`/search?query=${encodeURIComponent(category.name)}`}
                    className="text-xs font-semibold text-brand hover:underline"
                  >
                    More &rarr;
                  </Link>
                </div>

                {items[0] && (
                  <article className="group mb-4">
                    {items[0].image && (
                      <Link
                        href={getArticleUrl(items[0])}
                        className="relative block aspect-[16/9] rounded-lg overflow-hidden mb-2.5"
                      >
                        <Image
                          src={items[0].image}
                          alt={items[0].name || "Category news"}
                          fill
                          sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                          className="object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      </Link>
                    )}
                    <Link href={getArticleUrl(items[0])}>
                      <h4 className="font-serif text-base font-bold text-ink group-hover:text-brand line-clamp-2">
                        {items[0].name}
                      </h4>
                    </Link>
                  </article>
                )}

                <ul className="divide-y divide-rule/70">
                  {items.slice(1, 4).map((story) => (
                    <li key={story._id} className="py-2.5 first:pt-0 last:pb-0">
                      <Link
                        href={getArticleUrl(story)}
                        className="text-sm font-medium text-ink hover:text-brand line-clamp-2 block"
                      >
                        {story.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
