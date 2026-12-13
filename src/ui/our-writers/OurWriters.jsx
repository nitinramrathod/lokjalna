import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, PenTool } from "lucide-react";
import Container from "@/components/ui/Container";
import Badge from "@/components/ui/Badge";

const AVATAR_FALLBACK = "/images/placeholders/avtar-placeholder.png";

export default function OurWriters({ data = [] }) {
  return (
    <div className="py-10 sm:py-14">
      <Container>
        {/* Founder Section */}
        <section className="mb-14 rounded-xl border border-rule bg-paper-card p-6 shadow-editorial sm:p-8">
          <Badge tone="brand-soft" className="mb-3">
            Leadership &amp; Editorial Vision
          </Badge>
          <h1 className="font-serif text-3xl font-bold text-ink sm:text-4xl">
            संस्थापक आणि संपादकीय टीम
          </h1>

          <div className="mt-6 flex flex-col-reverse gap-6 lg:flex-row lg:items-center lg:gap-10">
            <div className="flex-1 space-y-4 text-base leading-relaxed text-ink-secondary">
              <p>
                <strong className="text-ink">राम राठोड</strong> हे{" "}
                <strong className="text-brand">जालना लोकज्योत</strong> या बातमी
                संस्थेचे संस्थापक असून, ते अंबड, जिल्हा जालना येथील रहिवासी आहेत. ते
                मठातांडा-दाढेगाव सहकारी संस्थेचे उपाध्यक्ष म्हणूनही कार्यरत असून,
                ग्रामीण भागातील शेतकरी, तरुण आणि सामान्य जनतेसाठी कार्य करण्याची त्यांची
                सातत्यपूर्ण तळमळ आहे.
              </p>
              <p>
                शेतकऱ्यांच्या समस्या, त्यांचे हक्क, बाजार व्यवस्थापन आणि शाश्वत शेती
                यांसाठी राम राठोड यांनी अनेक सामाजिक उपक्रम राबवले आहेत. त्यांच्या
                नेतृत्वामुळे जालना लोकज्योत ही फक्त बातमी संस्था न राहता, समाजाच्या
                बाजूने उभी राहणारी चळवळ बनली आहे.
              </p>
              <p className="font-medium text-ink">
                जालना लोकज्योत स्थापनेचा उद्देश एकच होता —{" "}
                <em className="text-brand">
                  &ldquo;जनतेच्या आवाजाला वाट करून देणे आणि सत्याला उजेडात आणणे.&rdquo;
                </em>
              </p>
            </div>

            <div className="relative h-64 w-52 shrink-0 self-center overflow-hidden rounded-xl bg-paper-subtle shadow-editorial lg:self-auto">
              <Image
                src="/images/about-us/ram-pratap-rathod.jpg"
                alt="Ram Pratap Rathod"
                fill
                sizes="208px"
                className="object-cover"
              />
            </div>
          </div>
        </section>

        {/* Writers Directory */}
        <section>
          <div className="mb-8 border-b border-rule pb-4">
            <h2 className="font-serif text-2xl font-bold text-ink sm:text-3xl">
              Our Writers &amp; Journalists
            </h2>
            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-ink-secondary sm:text-base">
              लोकज्योतमधील प्रत्येक बातमी मागे आहे एक समर्पित लेखक, जो सत्य, पारदर्शकता
              आणि समाजहितासाठी लेखन करतो. स्थानिक घडामोडी असोत, सखोल विश्लेषण असो किंवा
              राष्ट्रीय घडामोडी – या सर्वांमागे आहेत हे धाडसी आणि जाणकार व्यक्तिमत्व.
            </p>
          </div>

          {data && data.length > 0 ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {data.map((writer, index) => (
                <article
                  key={writer?._id || index}
                  className="flex flex-col rounded-xl border border-rule bg-paper-card p-6 shadow-editorial transition-all hover:border-ink/25 hover:shadow-editorial-md"
                >
                  <div className="flex items-center gap-4">
                    <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full border border-rule bg-paper-subtle">
                      <Image
                        src={writer?.image || AVATAR_FALLBACK}
                        alt={writer?.name || "Writer"}
                        fill
                        sizes="64px"
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <h3 className="truncate font-serif text-lg font-bold text-ink">
                        {writer?.name || "Journalist"}
                      </h3>
                      <Badge tone="neutral" className="mt-1">
                        {writer?.role || "Contributor"}
                      </Badge>
                    </div>
                  </div>

                  {writer?.bio && (
                    <p className="mt-4 line-clamp-3 flex-1 text-sm leading-relaxed text-ink-secondary">
                      {writer.bio}
                    </p>
                  )}

                  {writer?._id && (
                    <div className="mt-5 border-t border-rule/70 pt-3">
                      <Link
                        href={`/news/author-news?author_id=${writer._id}&name=${encodeURIComponent(
                          writer.name || ""
                        )}`}
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:underline"
                      >
                        <PenTool className="h-3.5 w-3.5" aria-hidden="true" />
                        View published stories
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                  )}
                </article>
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-rule bg-paper-card p-10 text-center text-sm text-ink-muted">
              Writer profiles are currently being updated.
            </div>
          )}
        </section>
      </Container>
    </div>
  );
}
