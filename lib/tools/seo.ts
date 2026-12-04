import "server-only";
import type { Metadata } from "next";
import { absoluteUrl, metaDescription, pageAlternates, SITE_NAME, SITE_URL } from "@/lib/seo";
import type { ResolvedTool, ResolvedCategory } from "./data";
import type { ToolCardData } from "@/components/tools/ToolCard";

export const toCard = (t: ResolvedTool): ToolCardData => ({
  slug: t.slug,
  name: t.name,
  description: t.description,
  icon: t.icon,
  href: t.href,
  kind: t.kind,
  access: t.access,
  categorySlug: t.category.slug,
  categoryName: t.category.name,
  launchedAt: t.launchedAt,
});

export function toolsMetadata(opts: { title: string; description: string; path: string; index: boolean }): Metadata {
  const url = absoluteUrl(opts.path);
  const description = metaDescription(opts.description);
  return {
    title: opts.title,
    description,
    alternates: pageAlternates(opts.path),
    openGraph: { type: "website", url, siteName: SITE_NAME, title: `${opts.title} | ${SITE_NAME}`, description },
    twitter: { card: "summary_large_image", title: `${opts.title} | ${SITE_NAME}`, description },
    // Until enough tools are live, the directory stays out of search results.
    ...(opts.index ? {} : { robots: { index: false, follow: true } }),
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: absoluteUrl(it.path) })),
  };
}

export function toolJsonLd(t: ResolvedTool) {
  const url = absoluteUrl(t.href);
  const out: object[] = [
    {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      name: t.name,
      description: t.seoDescription,
      url,
      applicationCategory: t.category.slug === "pdf" ? "UtilitiesApplication" : t.category.slug === "education" ? "EducationalApplication" : "BusinessApplication",
      operatingSystem: "Any (runs in a web browser)",
      isAccessibleForFree: t.access === "FREE",
      offers: t.access === "FREE" ? { "@type": "Offer", price: "0", priceCurrency: "PKR" } : undefined,
      publisher: { "@type": "Organization", name: SITE_NAME, url: `${SITE_URL}/` },
    },
    breadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "Tools", path: "/tools" },
      { name: t.category.name, path: `/tools/category/${t.category.slug}` },
      { name: t.name, path: t.href },
    ]),
  ];
  if (t.faqs.length) {
    out.push({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: t.faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    });
  }
  return out;
}

export function categoryPath(c: ResolvedCategory) {
  return `/tools/category/${c.slug}`;
}
