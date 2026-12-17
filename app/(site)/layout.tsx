import type { Metadata } from "next";
import { display, body, mono, serif } from "@/lib/site-fonts";
import "../globals.css";
import { ThemeProvider, THEME_INIT_SCRIPT } from "./providers";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FeatherProgressWidget from "@/components/FeatherProgressWidget";
import { getPublishedPosts } from "@/lib/public-data";
import AmbientSceneLoader from "@/components/AmbientSceneLoader";
import SmoothScroll from "@/components/SmoothScroll";
import LiquidGlassFx from "@/components/LiquidGlassFx";
import Script from "next/script";
import { ADSENSE_CLIENT } from "@/lib/ads";

import { SITE_TITLE, SITE_URL, SITE_NAME, SITE_DESCRIPTION } from "@/lib/seo";
import GoogleAnalytics from "@/components/GoogleAnalytics";

// Site-ownership codes from Google Search Console and Bing Webmaster Tools
// (the "HTML tag" verification method). Only needed if the domain isn't
// verified through DNS.
const GOOGLE_VERIFICATION = process.env.GOOGLE_SITE_VERIFICATION?.trim();
const BING_VERIFICATION = process.env.BING_SITE_VERIFICATION?.trim();

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_TITLE, template: `%s | ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  // Installable as a home-screen app (iPhone/iPad need this for notifications).
  appleWebApp: { capable: true, title: SITE_NAME, statusBarStyle: "black-translucent" },
  // Index everything public, and let Google show large image previews and full
  // snippets (needed for Top Stories, Discover and rich results).
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
  },
  ...(GOOGLE_VERIFICATION || BING_VERIFICATION
    ? {
        verification: {
          ...(GOOGLE_VERIFICATION ? { google: GOOGLE_VERIFICATION } : {}),
          ...(BING_VERIFICATION ? { other: { "msvalidate.01": BING_VERIFICATION } } : {}),
        },
      }
    : {}),
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: SITE_URL,
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
  // A square "B" icon that stays readable at the small sizes Google and
  // browser tabs use (the wordmark was unreadable there).
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "48x48" },
      { url: "/favicon.png", type: "image/png", sizes: "96x96" },
      { url: "/icon-192.png", type: "image/png", sizes: "192x192" },
    ],
    apple: "/apple-touch-icon.png",
  },
  // AdSense site-ownership check (the "meta tag" option in AdSense → Sites).
  ...(ADSENSE_CLIENT ? { other: { "google-adsense-account": ADSENSE_CLIENT } } : {}),
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const allPosts = await getPublishedPosts();
  const trending = allPosts.filter((p) => p.trending).slice(0, 5);
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${mono.variable} ${serif.variable}`} suppressHydrationWarning>
      <head>
        {/* Sets dark mode before the first paint (no light flash for dark-mode readers). */}
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body>
        <ThemeProvider>
          <SmoothScroll />
          <LiquidGlassFx />
          <AmbientSceneLoader />
          <FeatherProgressWidget trendingPosts={trending} />
          <Navbar />
          <main className="pt-28 sm:pt-32">
            {/* Pages keep their own side margins; this caps the width on big screens. */}
            <div className="mx-auto w-full max-w-[1400px]">{children}</div>
          </main>
          <Footer />
        </ThemeProvider>
        {/* AdSense loads only on the public site (the CMS and proofreading desk have
            their own layouts). The publisher ID is built in (lib/ads.ts).
            Auto ads and the consent message for EU/UK readers are controlled from
            the AdSense dashboard through this one script. */}
        {/* Google Analytics: public site only (not the CMS or the desk). */}
        <GoogleAnalytics />
        {ADSENSE_CLIENT && (
          <Script
            id="adsense"
            async
            // After the page has finished loading, so ads never slow down the
            // first view of a story.
            strategy="lazyOnload"
            crossOrigin="anonymous"
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`}
          />
        )}
      </body>
    </html>
  );
}
