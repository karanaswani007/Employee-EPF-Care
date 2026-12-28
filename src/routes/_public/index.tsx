import { createFileRoute } from "@tanstack/react-router";
import { HomePage } from "@/components/site/home-page";
import { getHome } from "@/lib/site/public-api";
import { absoluteUrl, pageHead } from "@/lib/site/seo";
import { safeHttp } from "@/lib/site/format";

export const Route = createFileRoute("/_public/")({
  loader: () => getHome(),
  head: ({ match }) => {
    const settings = match.context.nav.settings;
    const url = absoluteUrl(settings.publicUrl, "/");
    const home = url.endsWith("/") ? url : `${url}/`;
    const sameAs = [settings.linkedin, settings.facebook, settings.youtube, settings.instagram]
      .map((item) => safeHttp(item))
      .filter(Boolean);
    const organization: Record<string, unknown> = {
      "@type": "ProfessionalService",
      "@id": `${home}#organization`,
      name: settings.brandName,
      description: settings.seoDescription,
      url: home,
      image: `${home.replace(/\/$/, "")}/favicon.png`,
      areaServed: [
        { "@type": "City", name: "Hyderabad" },
        { "@type": "Country", name: "India" },
      ],
      founder: { "@type": "Person", name: settings.founderName },
      knowsAbout: ["Employees' Provident Fund", "ESI", "Payroll", "Employer compliance"],
    };
    if (settings.phone.trim()) organization.telephone = settings.phone.trim();
    if (settings.email.trim()) organization.email = settings.email.trim();
    if (settings.address.trim()) {
      organization.address = {
        "@type": "PostalAddress",
        streetAddress: settings.address.trim(),
        addressCountry: "IN",
      };
    }
    if (sameAs.length) organization.sameAs = sameAs;
    return pageHead({
      title: settings.seoTitle,
      description: settings.seoDescription,
      path: "/",
      publicUrl: settings.publicUrl,
      jsonLd: {
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "WebSite",
            "@id": `${home}#website`,
            name: settings.brandName,
            url: home,
            inLanguage: "en-IN",
            publisher: { "@id": `${home}#organization` },
            potentialAction: {
              "@type": "SearchAction",
              target: `${absoluteUrl(settings.publicUrl, "/blog")}?q={search_term_string}`,
              "query-input": "required name=search_term_string",
            },
          },
          organization,
        ],
      },
    });
  },
  component: Home,
});

function Home() {
  const { nav } = Route.useRouteContext();
  const data = Route.useLoaderData();
  return <HomePage nav={nav} featured={data.featured} posts={data.posts} faqs={data.faqs} testimonials={data.testimonials} />;
}
