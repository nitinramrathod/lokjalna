"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, PenTool } from "lucide-react";
import Container from "@/components/ui/Container";
import Badge from "@/components/ui/Badge";
import AuthorAvatar from "@/components/news/AuthorAvatar";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
    },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 18 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: "easeOut" },
  },
};

export default function OurWriters({ data = [] }) {
  return (
    <div className="py-10 sm:py-14">
      <Container>
        {/* Founder Section */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
          className="mb-14 rounded-2xl border border-rule bg-paper-card p-6 shadow-editorial sm:p-10 relative overflow-hidden"
        >
          <h1 className="font-serif text-3xl font-bold text-ink sm:text-4xl">
            संपादकीय नेतृत्व आणि आमचे लेखक
          </h1>

          <div className="mt-6 flex flex-col-reverse gap-8 lg:flex-row lg:items-center lg:gap-12">
            <div className="flex-1 space-y-4 text-base leading-relaxed text-ink-secondary">
              <p>
                <strong className="text-ink">राम प्रताप राठोड</strong> यांच्या संपादकीय
                नेतृत्वाखाली <strong className="text-brand">जालना लोकज्योत</strong>ची
                बातमीदारी केवळ घटना नोंदवण्यापुरती मर्यादित न राहता, सत्याचा सखोल शोध
                घेणारी आणि वाचकांचा विश्वास जपणारी ठरली आहे. अंबड आणि जालना
                जिल्ह्याच्या ग्रामीण वास्तवाची सखोल जाण असल्यामुळे प्रत्येक बातमीत
                सामान्य माणसाचा दृष्टिकोन स्पष्टपणे दिसून येतो.
              </p>
              <p>
                स्थानिक तरुण पत्रकार, ग्रामीण बातमीदार आणि अभ्यासू लेखक यांना
                स्वतंत्रपणे लिहिण्याचे आणि निर्भीडपणे प्रश्न मांडण्याचे व्यासपीठ त्यांनी
                निर्माण केले आहे. कोणत्याही दबावाला बळी न पडता तथ्यांवर आधारित, संतुलित
                आणि जबाबदार पत्रकारिता करणे, हीच त्यांच्या मार्गदर्शनाखालील संपादकीय
                टीमची ओळख आहे.
              </p>
              <blockquote className="rounded-xl border-l-4 border-brand bg-paper-subtle px-4 py-3 font-medium text-ink">
                <em className="text-brand">
                  &ldquo;प्रत्येक बातमीदाराच्या लेखणीतून जनतेच्या आवाजाला ताकद मिळाली पाहिजे आणि सत्याची ज्योत अखंड तेवत राहिली पाहिजे.&rdquo;
                </em>
              </blockquote>
            </div>

            <motion.div
              whileHover={{ scale: 1.02, rotate: -0.5 }}
              transition={{ type: "spring", stiffness: 260, damping: 20 }}
              className="relative h-72 w-56 shrink-0 self-center overflow-hidden rounded-2xl border border-rule bg-paper-subtle shadow-editorial-md lg:self-auto"
            >
              <Image
                src="/images/about-us/ram-pratap-rathod.jpg"
                alt="Ram Pratap Rathod"
                fill
                sizes="224px"
                className="object-cover"
              />
            </motion.div>
          </div>
        </motion.section>

        {/* Writers Directory */}
        <section>
          <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-rule pb-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-brand">
                Newsroom Contributors
              </span>
              <h2 className="font-serif text-2xl font-bold text-ink sm:text-3xl mt-1">
                Our Writers &amp; Journalists
              </h2>
              <p className="mt-2 max-w-3xl text-sm leading-relaxed text-ink-secondary sm:text-base">
                लोकज्योतमधील प्रत्येक बातमी मागे आहे एक समर्पित लेखक, जो सत्य, पारदर्शकता
                आणि समाजहितासाठी लेखन करतो. स्थानिक घडामोडी असोत, सखोल विश्लेषण असो किंवा
                राष्ट्रीय घडामोडी – या सर्वांमागे आहेत हे धाडसी आणि जाणकार व्यक्तिमत्व.
              </p>
            </div>
            <Badge tone="neutral" className="self-start sm:self-auto">
              {data.length} {data.length === 1 ? "Journalist" : "Journalists"}
            </Badge>
          </div>

          {data && data.length > 0 ? (
            <motion.div
              variants={containerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-40px" }}
              className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
            >
              {data.map((writer, index) => (
                <motion.article
                  key={writer?._id || index}
                  variants={cardVariants}
                  whileHover={{ y: -5 }}
                  transition={{ type: "spring", stiffness: 300, damping: 22 }}
                  className="group flex flex-col rounded-2xl border border-rule bg-paper-card p-6 shadow-editorial transition-shadow duration-300 hover:border-brand/40 hover:shadow-editorial-md"
                >
                  <div className="flex items-center gap-4">
                    {writer?._id ? (
                      <Link
                        href={`/news/author-news?author_id=${writer._id}&name=${encodeURIComponent(
                          writer.name || ""
                        )}`}
                        className="shrink-0"
                      >
                        <AuthorAvatar
                          name={writer?.name}
                          image={writer?.image}
                          size="lg"
                          className="transition-all duration-300 group-hover:scale-105 group-hover:border-brand"
                        />
                      </Link>
                    ) : (
                      <AuthorAvatar
                        name={writer?.name}
                        image={writer?.image}
                        size="lg"
                        className="transition-all duration-300 group-hover:scale-105 group-hover:border-brand"
                      />
                    )}
                    <div className="min-w-0">
                      {writer?._id ? (
                        <Link
                          href={`/news/author-news?author_id=${writer._id}&name=${encodeURIComponent(
                            writer.name || ""
                          )}`}
                          className="block truncate font-serif text-lg font-bold text-ink transition-colors group-hover:text-brand"
                        >
                          {writer?.name || "Journalist"}
                        </Link>
                      ) : (
                        <h3 className="truncate font-serif text-lg font-bold text-ink transition-colors group-hover:text-brand">
                          {writer?.name || "Journalist"}
                        </h3>
                      )}
                      <Badge tone="neutral" className="mt-1 capitalize">
                        {writer?.role === "publisher" ? "Writer" : writer?.role || "Contributor"}
                      </Badge>
                    </div>
                  </div>

                  {writer?.bio && (
                    <p className="mt-4 line-clamp-3 flex-1 text-sm leading-relaxed text-ink-secondary">
                      {writer.bio}
                    </p>
                  )}

                  {writer?._id && (
                    <div className="mt-5 border-t border-rule/70 pt-3.5">
                      <Link
                        href={`/news/author-news?author_id=${writer._id}&name=${encodeURIComponent(
                          writer.name || ""
                        )}`}
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:underline"
                      >
                        <PenTool className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>View news &amp; articles</span>
                        <ArrowRight
                          className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1"
                          aria-hidden="true"
                        />
                      </Link>
                    </div>
                  )}
                </motion.article>
              ))}
            </motion.div>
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
