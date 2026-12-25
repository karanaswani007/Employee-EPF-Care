import { createFileRoute } from "@tanstack/react-router";
import { FaqList, PageHero } from "@/components/site/chrome";
import { getFaqs } from "@/lib/site/public-api";
import { faqLd, pageHead } from "@/lib/site/seo";

export const Route = createFileRoute("/_public/faq")({
  loader: () => getFaqs(),
  head: ({ loaderData, match }) => {
    if (!loaderData) return {};
    return pageHead({
      title: "Frequently Asked Questions | EPF and ESI Consultancy",
      description: "Answers about this independent PF, ESI, and payroll consultancy, including what we do not guarantee.",
      path: "/faq",
      publicUrl: match.context.nav.settings.publicUrl,
      jsonLd: loaderData.length ? faqLd(loaderData) : undefined,
    });
  },
  component: FaqPage,
});

function FaqPage() {
  const faqs = Route.useLoaderData();
  const categories = [...new Set(faqs.map((faq) => faq.category))];
  return (
    <>
      <PageHero kicker="FAQ" title="Questions we are often asked" lede="Grouped by topic. Staff can edit every answer." />
      <div className="mx-auto max-w-3xl space-y-10 px-4 py-12">
        {categories.map((category) => (
          <section key={category}>
            <h2 className="font-display text-2xl font-semibold text-navy">{category}</h2>
            <div className="mt-4">
              <FaqList items={faqs.filter((faq) => faq.category === category)} />
            </div>
          </section>
        ))}
      </div>
    </>
  );
}
