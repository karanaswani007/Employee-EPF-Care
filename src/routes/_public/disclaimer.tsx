import { createFileRoute, notFound } from "@tanstack/react-router";
import { LegalArticle } from "@/components/site/legal-view";
import { getLegal } from "@/lib/site/public-api";
import { markMissing, pageHead, plainText } from "@/lib/site/seo";

export const Route = createFileRoute("/_public/disclaimer")({
  loader: async () => {
    const page = await getLegal({ data: "disclaimer" });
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
      path: "/disclaimer",
      publicUrl: match.context.nav.settings.publicUrl,
    });
  },
  component: DisclaimerPage,
});

function DisclaimerPage() {
  return <LegalArticle page={Route.useLoaderData()} />;
}
