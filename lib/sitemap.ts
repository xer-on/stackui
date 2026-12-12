import { componentDates } from "@/lib/component-dates";
import { categoryPath, componentPath } from "@/lib/component-paths";
import { allComponents, registry } from "@/lib/registry";
import { seoPagePath, seoPages } from "@/lib/seo-pages";
import { SITE_URL as SITE } from "@/lib/site";
import { allVariantPages, variantPath } from "@/lib/variant-pages";

type SitemapEntry = {
  url: string;
  lastModified?: string;
  changeFrequency?: "weekly" | "monthly";
  priority?: number;
};

/** Escapes text for XML element content and attribute values. */
export const escapeXml = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");

/** sitemap.xml, written by scripts/build-static.ts. */
export function sitemapXml() {
  const urls = sitemap()
    .map((entry) => {
      return [
        "<url>",
        `<loc>${escapeXml(entry.url)}</loc>`,
        entry.lastModified ? `<lastmod>${entry.lastModified}</lastmod>` : "",
        entry.changeFrequency ? `<changefreq>${entry.changeFrequency}</changefreq>` : "",
        entry.priority !== undefined ? `<priority>${entry.priority}</priority>` : "",
        "</url>",
      ].join("");
    })
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

export function sitemap(): SitemapEntry[] {
  const components = allComponents();
  const newestComponentDate = components
    .map((component) => componentDates(component.category.slug, component.slug).updatedAt)
    .sort()
    .at(-1);
  const staticPages: SitemapEntry[] = [
    { url: `${SITE}/`, lastModified: newestComponentDate, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE}/docs/ai-agents`, lastModified: "2026-07-04", changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE}/docs/motion-patterns`, lastModified: "2026-07-09", changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE}/docs/openui`, lastModified: "2026-08-13", changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE}/docs/theme`, lastModified: "2026-11-24", changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE}/themes`, lastModified: "2026-11-24", changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE}/tools/mojis`, lastModified: "2026-12-12", changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE}/tools/avatars`, lastModified: "2026-12-12", changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE}/brand`, lastModified: "2026-11-27", changeFrequency: "monthly", priority: 0.5 },
    { url: `${SITE}/playground`, lastModified: "2026-11-27", changeFrequency: "monthly", priority: 0.5 },
  ];
  const feedPages: SitemapEntry[] = [
    { url: `${SITE}/llms.txt`, lastModified: newestComponentDate, changeFrequency: "weekly", priority: 0.5 },
  ];

  const categoryPages: SitemapEntry[] = registry.map((category) => {
    const lastModified = category.components
      .map((component) => componentDates(category.slug, component.slug).updatedAt)
      .sort()
      .at(-1);
    return {
      url: `${SITE}${categoryPath(category.slug)}`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.8,
    };
  });

  // Component detail pages are the primary content. Machine endpoints
  // (/r/* JSON and raw text) are intentionally excluded from search.
  const componentPages: SitemapEntry[] = components.map((c) => ({
    url: `${SITE}${componentPath(c.category.slug, c.slug)}`,
    lastModified: componentDates(c.category.slug, c.slug).updatedAt,
    changeFrequency: "weekly",
    priority: 0.7,
  }));
  const variantPages: SitemapEntry[] = allVariantPages().map(({ category, comp, example }) => ({
    url: `${SITE}${variantPath(category, comp.slug, example.slug)}`,
    lastModified: componentDates(category, comp.slug).updatedAt,
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  // Tutorial pages, with their /guides list (linked from the footer).
  const landingPages: SitemapEntry[] = [
    {
      url: `${SITE}/guides`,
      lastModified: seoPages("guides")
        .map((page) => page.updatedAt)
        .sort()
        .at(-1),
      changeFrequency: "monthly",
      priority: 0.6,
    },
    ...seoPages("guides").map((page) => ({
      url: `${SITE}${seoPagePath("guides", page.slug)}`,
      lastModified: page.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];

  return [
    ...staticPages,
    ...categoryPages,
    ...componentPages,
    ...variantPages,
    ...feedPages,
    ...landingPages,
  ];
}
