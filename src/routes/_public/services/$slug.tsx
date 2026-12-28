import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Phone } from "lucide-react";
import { Breadcrumb, PageHero } from "@/components/site/chrome";
import { EnquiryForm } from "@/components/site/enquiry-form";
import { ServiceIcon } from "@/components/site/icon";
import { RichText } from "@/components/site/rich";
import { btn } from "@/lib/site/ui";
import { getService } from "@/lib/site/public-api";
import { telHref, whatsappHref } from "@/lib/site/format";
import { absoluteUrl, breadcrumbLd, faqLd, markMissing, pageHead } from "@/lib/site/seo";

export const Route = createFileRoute("/_public/services/$slug")({
  loader: async ({ params }) => {
    const service = await getService({ data: params.slug });
    if (!service) {
      markMissing();
      throw notFound();
    }
    return service;
  },
  head: ({ loaderData, match }) => {
    if (!loaderData) return {};
    const settings = match.context.nav.settings;
    const path = `/services/${loaderData.slug}`;
    const url = absoluteUrl(settings.publicUrl, path);
    return pageHead({
      title: loaderData.seoTitle || `${loaderData.title} | ${settings.brandName}`,
      description: loaderData.seoDescription || loaderData.summary,
      path,
      publicUrl: settings.publicUrl,
      jsonLd: [
        breadcrumbLd([
          { name: "Home", url: absoluteUrl(settings.publicUrl, "/") },
          { name: "Services", url: absoluteUrl(settings.publicUrl, "/services") },
          { name: loaderData.title, url },
        ]),
        {
          "@context": "https://schema.org",
          "@type": "Service",
          name: loaderData.title,
          description: loaderData.summary,
          url,
          areaServed: loaderData.slug.includes("hyderabad")
            ? [
                { "@type": "City", name: "Hyderabad" },
                { "@type": "Country", name: "India" },
              ]
            : { "@type": "Country", name: "India" },
          provider: {
            "@type": "ProfessionalService",
            name: settings.brandName,
            url: absoluteUrl(settings.publicUrl, "/"),
          },
        },
        loaderData.faqs.length ? faqLd(loaderData.faqs) : null,
      ],
    });
  },
  component: ServicePage,
});

function ServicePage() {
  const service = Route.useLoaderData();
  const { nav } = Route.useRouteContext();
  const wa = whatsappHref(nav.settings.whatsapp, nav.settings.whatsappMessage);
  const phone = telHref(nav.settings.phone);
  return (
    <>
      <div className="mx-auto max-w-6xl px-4 pt-8">
        <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Services", href: "/services" }, { label: service.title }]} />
      </div>
      <PageHero kicker="Service" title={service.title} lede={service.summary} />
      <article className="mx-auto grid max-w-6xl gap-10 px-4 py-12 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <ServiceIcon name={service.icon} className="h-8 w-8 text-navy" />
          <RichText text={service.body} />
          <h2 className="mt-10 font-display text-2xl font-semibold text-navy">Who it is for</h2>
          <p className="mt-3 leading-7">{service.eligibility}</p>
          <h2 className="mt-10 font-display text-2xl font-semibold text-navy">What you can expect</h2>
          <ul className="mt-4 grid gap-3">
            {service.benefits.map((item) => (
              <li key={item.title} className="rounded-xl border border-line p-4">
                <h3 className="font-semibold">{item.title}</h3>
                <p className="mt-1 text-sm text-muted">{item.body}</p>
              </li>
            ))}
          </ul>
          <h2 className="mt-10 font-display text-2xl font-semibold text-navy">Process</h2>
          <ol className="mt-4 space-y-3">
            {service.steps.map((step, index) => (
              <li key={step.title} className="flex gap-3">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-navy text-sm text-on-navy">{index + 1}</span>
                <span><strong>{step.title}.</strong> {step.body}</span>
              </li>
            ))}
          </ol>
          {service.faqs.length ? (
            <>
              <h2 className="mt-10 font-display text-2xl font-semibold text-navy">Questions on this service</h2>
              <dl className="mt-4 space-y-4">
                {service.faqs.map((faq) => (
                  <div key={faq.question}>
                    <dt className="font-semibold">{faq.question}</dt>
                    <dd className="mt-1 text-sm leading-6 text-muted">{faq.answer}</dd>
                  </div>
                ))}
              </dl>
            </>
          ) : null}
          <p className="mt-8 rounded-xl bg-paper p-4 text-sm leading-6">{service.disclaimer}</p>
        </div>
        <aside className="h-fit rounded-2xl border border-line p-5 lg:sticky lg:top-28">
          <h2 className="font-display text-xl font-semibold text-navy">Enquire about this service</h2>
          <div className="mt-4">
            <EnquiryForm
              services={nav.services}
              source="service"
              defaultService={service.slug}
              whatsapp={nav.settings.whatsapp}
              whatsappMessage={nav.settings.whatsappMessage}
            />
          </div>
          {wa ? <a className={`${btn("secondary")} mt-4 w-full`} href={wa}>WhatsApp</a> : null}
          {phone ? <a className={`${btn("secondary")} mt-2 w-full`} href={phone}><Phone className="h-4 w-4" aria-hidden="true" /> Call now</a> : null}
          {"related" in service && Array.isArray(service.related) ? (
            <div className="mt-6">
              <h3 className="text-sm font-semibold">Related services</h3>
              <ul className="mt-2 space-y-2 text-sm">
                {service.related.map((item) => (
                  <li key={item.slug}>
                    <Link className="text-royal hover:underline" to="/services/$slug" params={{ slug: item.slug }}>{item.title}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </aside>
      </article>
    </>
  );
}
