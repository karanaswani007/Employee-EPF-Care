import { createFileRoute } from "@tanstack/react-router";
import { configuredOrigin, sitemapXml, type SitemapEntry } from "@/lib/site/seo";

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const { ensureSeed } = await import("@/lib/site/seed.server");
        await ensureSeed();
        const { getSql } = await import("@/lib/db");
        const sql = await getSql();
        const [settings] = await sql<{ public_url: string; updated: string }>`
          select public_url, to_char(updated_at at time zone 'utc', 'YYYY-MM-DD') as updated
          from site_settings where id = 1
        `;
        const services = await sql<{ slug: string; updated: string }>`
          select slug, to_char(updated_at at time zone 'utc', 'YYYY-MM-DD') as updated
          from services where published = true order by sort, id
        `;
        const posts = await sql<{ slug: string; updated: string }>`
          select slug, to_char(coalesce(updated_at, published_at, created_at) at time zone 'utc', 'YYYY-MM-DD') as updated
          from blog_posts where status = 'published' order by published_at desc nulls last
        `;
        const legal = await sql<{ slug: string; updated: string }>`
          select slug, to_char(updated_at at time zone 'utc', 'YYYY-MM-DD') as updated
          from legal_pages order by slug
        `;
        const stamp = settings?.updated;
        const origin = configuredOrigin(settings?.public_url ?? "") || new URL(request.url).origin;
        const entries: SitemapEntry[] = [
          { path: "/", lastmod: stamp, priority: 1 },
          { path: "/services", lastmod: stamp, priority: 0.9 },
          { path: "/about", lastmod: stamp, priority: 0.7 },
          { path: "/who-we-serve", lastmod: stamp, priority: 0.7 },
          { path: "/faq", lastmod: stamp, priority: 0.7 },
          { path: "/contact", lastmod: stamp, priority: 0.8 },
          { path: "/blog", lastmod: posts[0]?.updated ?? stamp, priority: 0.6 },
          ...services.map((row) => ({ path: `/services/${row.slug}`, lastmod: row.updated, priority: 0.8 })),
          ...posts.map((row) => ({ path: `/blog/${row.slug}`, lastmod: row.updated, priority: 0.6 })),
          ...legal.map((row) => ({ path: `/${row.slug}`, lastmod: row.updated, priority: 0.3 })),
        ];
        return new Response(sitemapXml(origin, entries), {
          headers: {
            "content-type": "application/xml; charset=utf-8",
            "cache-control": "public, max-age=3600",
          },
        });
      },
    },
  },
});
