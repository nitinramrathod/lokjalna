"use client";
import React from "react";
import Link from "next/link";
import { Megaphone, UserCheck, AlertTriangle, ArrowRight } from "lucide-react";
import Container from "@/components/ui/Container";
import { useLanguage } from "@/context/LanguageContext";

export default function CitizenJournalismSection() {
  const { t } = useLanguage();

  const cards = [
    {
      href: "/submit-story",
      icon: Megaphone,
      badge: t("नागरिक पत्रकारिता", "Citizen Journalism"),
      title: t("तुमची बातमी पाठवा", "Share Your Story"),
      desc: t(
        "तुमच्या गावातील, शहरातील किंवा परिसरातील महत्त्वाची घटना फोटो व पुराव्यासह पाठवा. संपादकीय तपासणीनंतर ती प्रसिद्ध केली जाईल.",
        "Send local events, community achievements, or verified ground reports with photos. Published after editorial verification."
      ),
      cta: t("बातमी सबमिट करा", "Submit Story"),
      tone: "border-brand/25 bg-brand/[0.03]",
    },
    {
      href: "/report-public-issue",
      icon: AlertTriangle,
      badge: t("नागरी तक्रार", "Civic Watch"),
      title: t("सार्वजनिक समस्या नोंदवा", "Report a Public Issue"),
      desc: t(
        "रस्ते, पाणी टंचाई, वीज, कचरा, गटार, शाळा किंवा रुग्णालयाशी संबंधित समस्या प्रशासनापर्यंत पोहोचवा.",
        "Highlight road damage, water shortages, electricity outages, sanitation, school, or hospital issues in your area."
      ),
      cta: t("समस्या नोंदवा", "Report Issue"),
      tone: "border-amber-500/25 bg-amber-500/[0.03]",
    },
    {
      href: "/join-as-reporter",
      icon: UserCheck,
      badge: t("भरती / संधी", "Join Our Desk"),
      title: t("जालना लोकज्योतचे पत्रकार व्हा", "Become a Local Reporter"),
      desc: t(
        "जालना शहर, प्रत्येक तालुका आणि गाव पातळीवर प्रामाणिक व उत्साही स्थानिक प्रतिनिधींची आवश्यकता आहे.",
        "Apply to represent Jalna Lokjyot as a verified reporter in your taluka or village."
      ),
      cta: t("अर्ज करा", "Apply as Reporter"),
      tone: "border-emerald-500/25 bg-emerald-500/[0.03]",
    },
  ];

  return (
    <section className="py-10 sm:py-12">
      <Container>
        <div className="mb-6 max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-wider text-brand">
            {t("लोकसहभाग", "Community & Local Desk")}
          </p>
          <h2 className="mt-1 font-serif text-2xl font-bold text-ink sm:text-3xl">
            {t(
              "तुमचा आवाज, जालन्याची ताकद",
              "Citizen Journalism & Reporter Desk"
            )}
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {cards.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.href}
                className={`flex flex-col justify-between rounded-2xl border p-6 shadow-editorial transition-all hover:shadow-editorial-lg ${card.tone}`}
              >
                <div>
                  <div className="mb-4 flex items-center justify-between">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand/10 text-brand">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="rounded-full border border-rule bg-paper-card px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-ink-secondary">
                      {card.badge}
                    </span>
                  </div>
                  <h3 className="font-serif text-xl font-bold text-ink">
                    {card.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                    {card.desc}
                  </p>
                </div>

                <Link
                  href={card.href}
                  className="mt-6 inline-flex items-center gap-1.5 text-sm font-bold text-brand hover:underline"
                >
                  {card.cta}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
