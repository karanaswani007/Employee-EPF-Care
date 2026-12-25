import { createFileRoute, notFound } from "@tanstack/react-router";
import { LegalArticle } from "@/components/site/legal-view";
import { getLegal } from "@/lib/site/public-api";
import { markMissing, pageHead, plainText } from "@/lib/site/seo";

export const Route = createFileRoute("/_public/privacy")({
  loader: async () => {
    const page = await getLegal({ data: "privacy" });
    if (!page) {
      markMissing();
      throw notFound();
    }
    return page;
  },
  head: ({ loaderData, match }) => {
    if (!loaderData) return {};
    return pageHead({
      title: `${loaderData.title} | ${match.context.nav.settings.brandName}`,
      description: plainText(loaderData.body) || loaderData.title,
      path: "/privacy",
      publicUrl: match.context.nav.settings.publicUrl,
    });
  },
  component: PrivacyPage,
});

function PrivacyPage() {
  return <LegalArticle page={Route.useLoaderData()} />;
}
