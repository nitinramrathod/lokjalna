import React, { Suspense } from "react";
import localFont from "next/font/local";
import { Newsreader, Plus_Jakarta_Sans, Noto_Sans_Devanagari } from "next/font/google";
import ThemeProvider from "@/components/theme/ThemeProvider";
import ScrollToTop from "@/components/ui/ScrollToTop";
import TopProgressBar from "@/components/ui/TopProgressBar";
import { SITE_URL } from "@/utils/constants/jalna.constant";
import Script from "next/script";
import "./globals.css";

const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
  weight: "100 900",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const newsreader = Newsreader({
  subsets: ["latin"],
  variable: "--font-serif",
  display: "swap",
});

const notoDevanagari = Noto_Sans_Devanagari({
  subsets: ["devanagari", "latin"],
  variable: "--font-devanagari",
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Jalna News Today | जालना जिल्ह्यातील ताज्या बातम्या – Jalna Lokjyot",
    template: "%s | जालना लोकज्योत",
  },
  description:
    "जालना जिल्ह्यातील ताज्या बातम्या, राजकारण, शेती, शिक्षण, गुन्हेगारी, सामाजिक प्रश्न आणि गावोगावीच्या घडामोडी वाचा.",
  alternates: {
    canonical: SITE_URL,
    languages: {
      "mr-IN": SITE_URL,
      "en-IN": SITE_URL,
    },
    types: {
      "application/rss+xml": `${SITE_URL}/rss.xml`,
    },
  },
};

const themeInitScript = `
(function() {
  try {
    var saved = localStorage.getItem('theme') || 'system';
    var isDark = saved === 'dark' || (saved === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    if (isDark) document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
  } catch (e) {}
})();
`;

export default function RootLayout({ children }) {
  return (
    <html
      lang="mr"
      suppressHydrationWarning
      className={`${plusJakarta.variable} ${newsreader.variable} ${notoDevanagari.variable} ${geistMono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "NewsMediaOrganization",
              name: "जालना लोकज्योत (Jalna Lokjyot)",
              url: SITE_URL,
              logo: `${SITE_URL}/images/jalna-lokjyot.png`,
              address: {
                "@type": "PostalAddress",
                addressLocality: "Jalna",
                addressRegion: "Maharashtra",
                addressCountry: "IN",
              },
            }),
          }}
        />
        <link rel="apple-touch-icon" sizes="180x180" href="/images/logos/apple-touch-icon.png" />
        <link rel="icon" type="image/png" sizes="32x32" href="/images/logos/favicon-32x32.png" />
        <link rel="icon" type="image/png" sizes="16x16" href="/images/logos/favicon-16x16.png" />
      </head>
      <body className="min-h-screen bg-paper text-ink antialiased selection:bg-brand/15 selection:text-brand">
        {process.env.NEXT_PUBLIC_GA_ID && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${process.env.NEXT_PUBLIC_GA_ID}`}
              strategy="afterInteractive"
            />
            <Script id="ga-init" strategy="afterInteractive">
              {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${process.env.NEXT_PUBLIC_GA_ID}',{anonymize_ip:true});`}
            </Script>
          </>
        )}
        <ThemeProvider>
          <Suspense fallback={null}>
            <TopProgressBar />
          </Suspense>
          {children}
          <ScrollToTop />
        </ThemeProvider>
      </body>
    </html>
  );
}
