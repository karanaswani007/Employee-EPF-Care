import { createFileRoute } from "@tanstack/react-router";
import { EnquiryForm } from "@/components/site/enquiry-form";
import { PageHero } from "@/components/site/chrome";
import { absoluteUrl, pageHead } from "@/lib/site/seo";

export const Route = createFileRoute("/_public/enquiry")({
  head: ({ match }) => {
    const settings = match.context.nav.settings;
    const description =
      "Send an employee, employer, HR, or corporate enquiry to Employee EPF Care for Hyderabad and pan-India consultancy assistance.";
    return pageHead({
      title: `Online Enquiry | ${settings.brandName}`,
      description,
      path: "/enquiry",
      publicUrl: settings.publicUrl,
      jsonLd: {
        "@context": "https://schema.org",
        "@type": "ContactPage",
        name: `Online Enquiry | ${settings.brandName}`,
        url: absoluteUrl(settings.publicUrl, "/enquiry"),
        description,
      },
    });
  },
  component: EnquiryPage,
});

function EnquiryPage() {
  const { nav } = Route.useRouteContext();
  return (
    <>
      <PageHero
        kicker="Hyderabad · PAN India"
        title="Online enquiry"
        lede="Tell us whether you are an employee, employer, HR contact, or organisation, then choose the service that best fits your question."
      />
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 lg:grid-cols-[minmax(0,0.7fr)_minmax(0,1.3fr)]">
        <aside className="rounded-2xl bg-paper p-6">
          <h2 className="font-display text-xl font-semibold text-navy">Before you send</h2>
          <ul className="mt-4 list-disc space-y-3 pl-5 text-sm leading-6 text-muted">
            <li>Hyderabad is our primary market; service enquiries are welcome from across India.</li>
            <li>Share a short description only. Do not include Aadhaar, PAN, bank details, identity documents, passwords, or OTPs.</li>
            <li>Submitting an enquiry does not guarantee an outcome or create a professional engagement by itself.</li>
          </ul>
        </aside>
        <div className="rounded-2xl border border-line bg-card p-5 sm:p-7">
          <EnquiryForm
            services={nav.services}
            source="online-enquiry"
            whatsapp={nav.settings.whatsapp}
            whatsappMessage={nav.settings.whatsappMessage}
          />
        </div>
      </div>
    </>
  );
}
