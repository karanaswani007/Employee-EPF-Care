import { createIsomorphicFn } from "@tanstack/react-start";
import { getRequestUrl, setResponseStatus } from "@tanstack/react-start/server";

const requestOrigin = createIsomorphicFn()
  .server(() => {
    try {
      return new URL(getRequestUrl()).origin;
    } catch {
      return "";
    }
  })
  .client(() => (typeof window === "undefined" ? "" : window.location.origin));

export const markMissing = createIsomorphicFn()
  .server(() => {
    setResponseStatus(404);
  })
  .client(() => {});

export function configuredOrigin(publicUrl: string): string {
  const raw = publicUrl.trim();
  if (!raw) return "";
  try {
    const url = new URL(raw);
    if (url.protocol === "https:" || url.protocol === "http:") return url.origin;
  } catch {
    return "";
  }
  return "";
}

export function absoluteUrl(publicUrl: string, path: string): string {
  const clean = path.startsWith("/") ? path : `/${path}`;
  const base = configuredOrigin(publicUrl) || requestOrigin();
  if (!base) return clean;
  return clean === "/" ? `${base}/` : `${base}${clean}`;
}

export function clipMeta(value: string, max = 155): string {
  const text = value.replace(/\s+/g, " ").trim();
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  const space = cut.lastIndexOf(" ");
  return `${(space > 80 ? cut.slice(0, space) : cut).trim()}…`;
}

export function plainText(value: string, max = 155): string {
  const text = value
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/[*_`>#]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return clipMeta(text, max);
}

export function xmlEscape(value: string): string {
  return value
    .replaceAll("\u0026", "\u0026amp;")
    .replaceAll("\u003c", "\u0026lt;")
    .replaceAll("\u003e", "\u0026gt;")
    .replaceAll('"', "\u0026quot;");
}

export type SitemapEntry = { path: string; lastmod?: string; priority: number };

export function sitemapXml(origin: string, entries: SitemapEntry[]): string {
  const urls = entries.map((entry) => {
    const loc = xmlEscape(`${origin}${entry.path === "/" ? "/" : entry.path}`);
    const last = entry.lastmod ? `\n    <lastmod>${xmlEscape(entry.lastmod)}</lastmod>` : "";
    return `  <url>\n    <loc>${loc}</loc>${last}\n    <priority>${entry.priority.toFixed(1)}</priority>\n  </url>`;
  });
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`;
}

type JsonBlock = Record<string, unknown>;

export function pageHead(input: {
  title: string;
  description: string;
  path: string;
  publicUrl?: string;
  index?: boolean;
  jsonLd?: JsonBlock | Array<JsonBlock | null | undefined | false>;
}) {
  const href = absoluteUrl(input.publicUrl ?? "", input.path);
  const blocks = (Array.isArray(input.jsonLd) ? input.jsonLd : input.jsonLd ? [input.jsonLd] : []).filter(
    (block): block is JsonBlock => Boolean(block),
  );
  const meta: Array<Record<string, unknown>> = [
    { title: input.title },
    { name: "description", content: clipMeta(input.description) },
    {
      name: "robots",
      content: input.index === false ? "noindex, nofollow" : "index, follow, max-image-preview:large",
    },
  ];
  for (const block of blocks) meta.push({ "script:ld+json": block });
  const links = href.startsWith("http")
    ? [
        { rel: "canonical", href },
        { rel: "alternate", hrefLang: "en-IN", href },
        { rel: "alternate", hrefLang: "x-default", href },
      ]
    : [];
  return { meta, links };
}

export function breadcrumbLd(items: { name: string; url?: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      ...(item.url ? { item: item.url } : {}),
    })),
  };
}

export function faqLd(items: { question: string; answer: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };
}
