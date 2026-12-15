import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ShieldCheck, Scale, Users, HeartHandshake } from "lucide-react";
import Container from "@/components/ui/Container";
import Badge from "@/components/ui/Badge";

const values = [
  {
    icon: ShieldCheck,
    title: "सत्य आणि तथ्यांवर आधारित पत्रकारिता",
    desc: "निष्पक्ष पडताळणी आणि विश्वसनीय स्त्रोतांच्या आधारे बातम्यांचे सादरीकरण.",
  },
  {
    icon: Scale,
    title: "स्वतंत्र व निर्भीड भूमिका",
    desc: "कोणत्याही राजकीय पक्ष किंवा दबावापासून मुक्त, केवळ जनहिताला प्राधान्य.",
  },
  {
    icon: Users,
    title: "ग्रामीण आवाजाला व्यासपीठ",
    desc: "शहरासोबतच ग्रामीण व उपेक्षित भागातील प्रश्नांना मुख्य प्रवाहात स्थान.",
  },
  {
    icon: HeartHandshake,
    title: "वाचकांशी प्रामाणिक बांधिलकी",
    desc: "पारदर्शक, जबाबदार आणि लोकसहभागातून घडणारी पत्रकारिता.",
  },
];

export default function AboutUs() {
  return (
    <div className="py-10 sm:py-14">
      <Container>
        {/* Editorial Intro */}
        <section className="mx-auto max-w-4xl border-b border-rule pb-10">
          <Badge tone="brand-soft" className="mb-3">
            About जालना लोकज्योत
          </Badge>
          <h1 className="font-serif text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            आमच्याविषयी — सत्याची ज्योत, जालन्याचा आवाज!
          </h1>
          <div className="mt-6 space-y-4 text-base leading-relaxed text-ink-secondary sm:text-lg">
            <p>
              <strong className="text-brand">जालना लोकज्योत</strong> ही एक स्वतंत्र,
              पारदर्शक आणि लोकहितासाठी कार्य करणारी मराठी न्यूज वेबसाईट आहे. आमचे ध्येय
              म्हणजे सत्य, विवेचनात्मक आणि जबाबदारीने पत्रकारिता लोकांपर्यंत पोहोचवणे.
            </p>
            <p>
              डिजिटल युगात लोकांना खऱ्या, बिनधास्त आणि विश्लेषणात्मक बातम्यांची गरज आहे.{" "}
              <strong className="text-brand">जालना लोकज्योत</strong> या माध्यमातून
              आम्ही समाजातील महत्त्वाच्या घटना, राजकारण, समाजकारण, ग्रामीण समस्या, आणि
              लोकजीवनाशी निगडित मुद्दे आपल्या मातृभाषेत पोहोचवतो.
            </p>
          </div>
        </section>

        {/* Founder Spotlight */}
        <section className="mx-auto max-w-4xl border-b border-rule py-12">
          <h2 className="mb-6 font-serif text-2xl font-bold text-ink sm:text-3xl">
            संस्थापकाबद्दल
          </h2>
          <div className="flex flex-col gap-6 rounded-xl border border-rule bg-paper-card p-6 shadow-editorial sm:flex-row sm:items-start sm:p-8">
            <div className="relative h-64 w-52 shrink-0 self-center overflow-hidden rounded-lg bg-paper-subtle sm:self-start">
              <Image
                src="/images/about-us/ram-pratap-rathod.jpg"
                alt="Ram Pratap Rathod"
                fill
                sizes="208px"
                className="object-cover"
              />
            </div>
            <div className="space-y-4 text-base leading-relaxed text-ink-secondary">
              <div>
                <h3 className="font-serif text-xl font-bold text-ink">
                  राम प्रताप राठोड
                </h3>
                <p className="text-xs font-semibold uppercase tracking-wider text-brand">
                  संस्थापक, जालना लोकज्योत
                </p>
              </div>
              <p>
                <strong className="text-ink">राम प्रताप राठोड</strong> हे{" "}
                <strong className="text-brand">जालना लोकज्योत</strong> या डिजिटल
                वृत्तसंस्थेचे संस्थापक असून, ते अंबड (जि. जालना) येथील रहिवासी आहेत.
                मठातांडा-दाढेगाव सहकारी संस्थेचे उपाध्यक्ष म्हणून कार्यरत असताना
                ग्रामीण भागातील शेतकरी, तरुण आणि सर्वसामान्य नागरिकांच्या जीवनाशी
                त्यांचा थेट आणि जिव्हाळ्याचा संपर्क राहिला आहे.
              </p>
              <p>
                शेतीमाल बाजार व्यवस्थापन, शेतकऱ्यांचे हक्क, आणि शाश्वत ग्रामीण विकास
                यांसाठी त्यांनी अनेक सामाजिक व सहकारी उपक्रमांचे नेतृत्व केले आहे.
                ग्रामीण जनतेचे प्रश्न प्रभावीपणे समाजासमोर आणि प्रशासनासमोर मांडता
                यावेत, या दूरदृष्टीतूनच त्यांनी{" "}
                <strong className="text-brand">जालना लोकज्योत</strong>ची स्थापना
                केली.
              </p>
              <blockquote className="border-l-4 border-brand bg-paper-subtle px-4 py-3 text-sm italic text-ink">
                &ldquo;सत्य, पारदर्शकता आणि लोकसहभागाच्या बळावर प्रत्येक गावाचा आवाज मुख्य प्रवाहात पोहोचवणे, हेच आमचे ध्येय आहे.&rdquo;
              </blockquote>
            </div>
          </div>
        </section>

        {/* Core Values */}
        <section className="mx-auto max-w-4xl pt-12">
          <h2 className="mb-6 font-serif text-2xl font-bold text-ink sm:text-3xl">
            आमची मूल्ये
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {values.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-xl border border-rule bg-paper-card p-5 shadow-editorial"
                >
                  <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-brand-light text-brand">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="font-serif text-base font-bold text-ink">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-rule bg-paper-subtle p-6">
            <div>
              <h3 className="font-serif text-lg font-bold text-ink">
                आमच्या पत्रकार टीमला भेटा
              </h3>
              <p className="text-sm text-ink-muted">
                जालना लोकज्योतसाठी लेखन करणारे समर्पित पत्रकार आणि लेखक.
              </p>
            </div>
            <Link
              href="/our-writers"
              className="inline-flex items-center rounded-md bg-brand px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-hover"
            >
              View Our Writers
            </Link>
          </div>
        </section>

        {/* Editorial, Fact-Checking, Corrections & Advertiser Policies */}
        <section className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="rounded-xl border border-rule bg-paper-card p-6 shadow-editorial">
            <h2 className="font-serif text-xl font-bold text-ink">
              Editorial &amp; Fact-Checking Policy
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
              जालना लोकज्योतवरील प्रत्येक बातमी प्रसिद्ध होण्यापूर्वी संपादकीय मंडळाकडून तपासली जाते. आम्ही प्राथमिक स्रोत, अधिकृत निवेदने आणि प्रत्यक्ष पुराव्यांना प्राधान्य देतो. नागरिक पत्रकारिता व वाचकांनी पाठवलेल्या बातम्या पडताळणीनंतरच प्रकाशित केल्या जातात.
            </p>
          </div>
          <div className="rounded-xl border border-rule bg-paper-card p-6 shadow-editorial">
            <h2 className="font-serif text-xl font-bold text-ink">
              Corrections &amp; Advertiser Disclosure
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
              एखाद्या बातमीत तथ्यात्मक चूक आढळल्यास प्रत्येक लेखाखाली असलेल्या &ldquo;Report an Error&rdquo; बटणाद्वारे वाचक दुरुस्ती सुचवू शकतात. प्रायोजित मजकूर (Sponsored), जनसंपर्क पत्रक (Press Release) व मते (Opinion) स्वतंत्रपणे स्पष्ट लेबलसह दाखवली जातात.
            </p>
          </div>
        </section>
      </Container>
    </div>
  );
}
