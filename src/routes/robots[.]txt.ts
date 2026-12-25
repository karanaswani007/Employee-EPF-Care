import { createFileRoute } from "@tanstack/react-router";
import { configuredOrigin } from "@/lib/site/seo";

export const Route = createFileRoute("/robots.txt")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const { ensureSeed } = await import("@/lib/site/seed.server");
        await ensureSeed();
        const { getSql } = await import("@/lib/db");
        const sql = await getSql();
        const [settings] = await sql<{ public_url: string }>`select public_url from site_settings where id = 1`;
        const origin = configuredOrigin(settings?.public_url ?? "") || new URL(request.url).origin;
        const body = [
          "User-agent: *",
          "Allow: /",
          "Disallow: /admin",
          "Disallow: /login",
          "Disallow: /api/",
          "",
          `Sitemap: ${origin}/sitemap.xml`,
          "",
        ].join("\n");
        return new Response(body, {
          headers: {
            "content-type": "text/plain; charset=utf-8",
            "cache-control": "public, max-age=3600",
          },
        });
      },
    },
  },
});
