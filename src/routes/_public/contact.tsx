import { createFileRoute } from "@tanstack/react-router";
import { Mail, MapPin, Phone } from "lucide-react";
import { EnquiryForm } from "@/components/site/enquiry-form";
import { PageHero } from "@/components/site/chrome";
import { telHref } from "@/lib/site/format";
import { absoluteUrl, pageHead } from "@/lib/site/seo";

export const Route = createFileRoute("/_public/contact")({
  head: ({ match }) => {
    const settings = match.context.nav.settings;
    const url = absoluteUrl(settings.publicUrl, "/contact");
    const page: Record<string, unknown> = {
      "@context": "https://schema.org",
      "@type": "ContactPage",
      name: `Contact ${settings.brandName}`,
      url,
      description: "Contact Employee EPF Care for PF, ESI, payroll, or employer compliance assistance in Hyderabad and across India. Do not include identity numbers or passwords.",
      mainEntity: { "@type": "ProfessionalService", name: settings.brandName, url: absoluteUrl(settings.publicUrl, "/") },
    };
    return pageHead({
      title: `Contact ${settings.brandName}`,
      description: "Contact Employee EPF Care for PF, ESI, payroll, or employer compliance assistance in Hyderabad and across India. Do not include identity numbers or passwords.",
      path: "/contact",
      publicUrl: settings.publicUrl,
      jsonLd: page,
    });
  },
  component: ContactPage,
});

function ContactPage() {
  const { nav } = Route.useRouteContext();
  const { settings } = nav;
  const phone = telHref(settings.phone);
  const map = settings.mapQuery.trim();
  return (
    <>
      <PageHero kicker="Hyderabad · PAN India" title="Talk to the consultancy" lede="Choose whether you are an employee, employer, HR contact, or organisation, then select the service. A reference number comes back on this page." />
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 lg:grid-cols-5">
        <aside className="space-y-4 lg:col-span-2">
          <h2 className="font-display text-xl font-semibold text-navy">Published details</h2>
          {phone ? (
            <p className="flex gap-2"><Phone className="h-5 w-5 text-navy" aria-hidden="true" /><a href={phone}>{settings.phone}</a></p>
          ) : (
            <p className="text-sm text-muted">A phone number has not been published yet. Use the form and choose how you prefer to be reached.</p>
          )}
          {settings.email ? (
            <p className="flex gap-2"><Mail className="h-5 w-5 text-navy" aria-hidden="true" /><a href={`mailto:${settings.email}`}>{settings.email}</a></p>
          ) : null}
          {settings.address ? (
            <p className="flex gap-2"><MapPin className="h-5 w-5 text-navy" aria-hidden="true" />{settings.address}</p>
          ) : null}
          {settings.hours ? <p><span className="font-semibold">Hours. </span>{settings.hours}</p> : <p className="text-sm text-muted">Business hours will show here when they are added in staff settings.</p>}
          {map ? (
            <iframe
              title="Office map"
              className="h-64 w-full rounded-xl border border-line"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              src={`https://maps.google.com/maps?q=${encodeURIComponent(map)}&output=embed`}
            />
          ) : null}
        </aside>
        <div className="rounded-2xl border border-line p-5 lg:col-span-3">
          <EnquiryForm
            services={nav.services}
            source="contact"
            whatsapp={settings.whatsapp}
            whatsappMessage={settings.whatsappMessage}
          />
        </div>
      </div>
    </>
  );
}
