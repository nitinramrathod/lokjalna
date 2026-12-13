import AboutUs from "@/ui/about-us/AboutUs";
import SEOJsonLd from "@/utils/helper/SEOJsonLd";
import React from "react";

export const metadata = {
  title: "About Us",
  description:
    "Learn about the mission, founder, and editorial values of जालना लोकज्योत (Jalna Lokjyot).",
  alternates: {
    canonical: "https://jalnalokjyot.vercel.app/about-us",
  },
};

export default function AboutUsPage() {
  return (
    <>
      <AboutUs />
      <SEOJsonLd
        type="AboutPage"
        data={{
          name: "About Us - Jalna Lokjyot News",
          url: "https://jalnalokjyot.vercel.app/about-us",
          description:
            "Learn about the mission, team, and values of Jalna Lokjyot – your trusted Marathi and English news source.",
          publisher: {
            "@type": "Organization",
            name: "Jalna Lokjyot",
            logo: {
              "@type": "ImageObject",
              url: "https://jalnalokjyot.vercel.app/images/jalna-lokjyot.png",
            },
          },
        }}
      />
    </>
  );
}
