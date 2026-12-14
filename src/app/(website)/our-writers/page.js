import OurWriters from "@/ui/our-writers/OurWriters";
import SEOJsonLd from "@/utils/helper/SEOJsonLd";
import { fetchPublicWriters } from "@/utils/services/dashboard.services";

export const revalidate = 600;

export const metadata = {
  title: "Our Writers",
  description:
    "Meet the journalists, reporters, and contributors behind जालना लोकज्योत (Jalna Lokjyot).",
  alternates: {
    canonical: "https://jalnalokjyot.vercel.app/our-writers",
  },
};

export default async function OurWritersPage() {
  let users = [];
  try {
    const res = await fetchPublicWriters();
    users = res?.data?.data || [];
  } catch (error) {
    console.error("Error fetching writers:", error);
  }

  return (
    <>
      <OurWriters data={users} />
      <SEOJsonLd
        type="WebPage"
        data={{
          name: "Our Writers - Jalna Lokjyot News",
          url: "https://jalnalokjyot.vercel.app/our-writers",
          description:
            "Meet the journalists and contributors behind Jalna Lokjyot’s quality news content.",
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
