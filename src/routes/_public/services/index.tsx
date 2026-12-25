import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHero } from "@/components/site/chrome";
import { ServiceIcon } from "@/components/site/icon";
import { getServices } from "@/lib/site/public-api";
import { absoluteUrl, pageHead } from "@/lib/site/seo";

export const Route = createFileRoute("/_public/services/")({
  loader: () => getServices(),
  head: ({ loaderData, match }) => {
    if (!loaderData) return {};
    const publicUrl = match.context.nav.settings.publicUrl;
    return pageHead({
      title: "PF, ESI, Payroll and Employer Compliance Services",
      description: "Independent consultancy services for EPF, ESI, TDS, payroll, and employer compliance across India.",
      path: "/services",
      publicUrl,
      jsonLd: {
        "@context": "https://schema.org",
        "@type": "ItemList",
        name: "Consultancy services",
        itemListElement: loaderData.map((service, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: service.title,
          url: absoluteUrl(publicUrl, `/services/${service.slug}`),
        })),
      },
    });
  },
  component: ServicesPage,
});

function ServicesPage() {
  const services = Route.useLoaderData();
  return (
    <>
      <PageHero
        kicker="Services"
        title="Consultancy services"
        lede="Each service is an explanation and a way to start a conversation. None of them is a government filing desk."
      />
      <div className="mx-auto grid max-w-6xl gap-4 px-4 py-12 sm:grid-cols-2 lg:grid-cols-3">
        {services.map((service) => (
          <Link
            key={service.slug}
            to="/services/$slug"
            params={{ slug: service.slug }}
            className="rounded-2xl border border-line bg-card p-5 shadow-card hover:-translate-y-0.5 hover:border-royal"
          >
            <ServiceIcon name={service.icon} className="h-7 w-7 text-navy" />
            <h2 className="mt-4 font-display text-xl font-semibold text-navy">{service.title}</h2>
            <p className="mt-2 text-sm leading-6 text-muted">{service.summary}</p>
          </Link>
        ))}
      </div>
    </>
  );
}
