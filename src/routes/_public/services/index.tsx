import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHero } from "@/components/site/chrome";
import { ServiceIcon } from "@/components/site/icon";
import { getServices } from "@/lib/site/public-api";
import { absoluteUrl, pageHead } from "@/lib/site/seo";

type ServiceCoverage = { title: string; items: string[] };
type ServiceGroup = { title: string; slugs: string[]; coverage: ServiceCoverage[] };

const serviceGroups: ServiceGroup[] = [
  {
    title: "EPFO & Employee PF Services",
    slugs: ["epfo-pf-consultancy", "pf-consultant-hyderabad", "pf-withdrawal-assistance", "pf-transfer-assistance", "pf-kyc-uan-assistance", "pf-pension-eps-guidance", "epfo-claim-rejection-hyderabad"],
    coverage: [{
      title: "Employee PF assistance includes",
      items: [
        "PF Final Withdrawal – Form 19",
        "Pension Withdrawal – Form 10C",
        "Monthly Pension – Form 10D",
        "PF Advance – Form 31",
        "PF Transfer – Form 13",
        "UAN Activation and Aadhaar Linking",
        "KYC and Profile Corrections",
        "Name, DOB, Gender and Father/Spouse Name Correction",
        "Date of Joining and Date of Exit Correction",
        "Reason of Leaving Correction",
        "PF Claim Rejection and Clarification",
        "Claim Already Settled / Amount Not Received",
        "Higher Wages and Pension Deduction Matters",
        "NCP and Service History Issues",
        "Overlapping Service and Contribution Gap Issues",
        "Rejoining and Previous Employment Issues",
        "PF Passbook and Contribution Issues",
      ],
    }],
  },
  {
    title: "PF Delinking Services",
    slugs: ["pf-delinking-hyderabad"],
    coverage: [{
      title: "PF record issues include",
      items: [
        "Wrong Member ID Delinking",
        "Incorrect UAN and Member ID Issues",
        "Duplicate Member ID Issues",
        "Incorrect Employment History",
        "Wrong Employer Mapping",
        "Multiple UAN-Related Issues",
        "Incorrect PF Service Record Correction",
      ],
    }],
  },
  {
    title: "Private PF Trust Services",
    slugs: ["private-pf-trust-consultancy"],
    coverage: [
      {
        title: "Employer names people ask about (no affiliation)",
        items: ["Wipro", "Adecco", "HCL", "TCS", "Shriram Finance", "IndusInd Bank", "Raymond", "TeamLease", "Other Private PF Trust Companies"],
      },
      {
        title: "Private trust assistance includes",
        items: [
          "Trust PF Withdrawal",
          "Trust to EPFO Transfer",
          "EPFO to Trust Transfer",
          "Trust Transfer Rejection",
          "Annexure K Assistance",
          "PF Settlement and Transfer Issues",
          "Trust Service History and Contribution Issues",
        ],
      },
    ],
  },
  {
    title: "ESI Services",
    slugs: ["esi-consultancy", "esi-consultant-hyderabad"],
    coverage: [{
      title: "ESI assistance includes",
      items: [
        "Employer ESI Registration",
        "Employee ESI Registration",
        "ESI IP Number Assistance",
        "Monthly ESI Contribution and Filing",
        "ESI Portal Issues",
        "ESI Documentation and Compliance",
      ],
    }],
  },
  {
    title: "Income Tax & TDS",
    slugs: ["income-tax-consultancy", "tds-consultancy"],
    coverage: [{
      title: "Tax and TDS assistance includes",
      items: [
        "Income Tax Return (ITR) Filing",
        "TDS-Related Services",
        "Form 15G / Form 15H",
        "TDS Refund Assistance",
        "Form 16 Assistance",
        "PAN-Related Services",
        "Income Tax Notice and Refund Assistance",
        "AIS / Form 26AS Assistance",
        "PF Withdrawal TDS Matters",
      ],
    }],
  },
  {
    title: "Employer & Establishment Services",
    slugs: ["employer-compliance", "pf-esi-employer-services-hyderabad"],
    coverage: [{
      title: "Employer support includes",
      items: [
        "PF Establishment Registration",
        "ESI Establishment Registration",
        "ECR Challan Preparation and Filing",
        "Employer Portal Assistance",
        "Employee Joining and Exit Updates",
        "Employee KYC and Profile Updates",
        "DSC Creation and Renewal",
        "PF / ESI Compliance Assistance",
        "Employer Documentation and Clarifications",
        "Establishment-Related Corrections",
      ],
    }],
  },
  {
    title: "HR & Payroll",
    slugs: ["hr-compliance-consultancy", "payroll-management"],
    coverage: [{
      title: "HR and payroll support includes",
      items: [
        "Payroll Processing",
        "Salary Slip Preparation",
        "Employee Onboarding and Exit Documentation",
        "Full and Final Settlement",
        "Salary and Payroll Calculations",
        "Employee Documentation",
        "Leave and Attendance Records",
        "Bonus and Arrears Calculations",
      ],
    }],
  },
  {
    title: "Labour Law & Statutory Compliance",
    slugs: ["labour-law-statutory-compliance"],
    coverage: [{
      title: "Compliance assistance includes",
      items: [
        "Minimum Wages Assistance",
        "Professional Tax (PT)",
        "Labour Welfare Fund (LWF)",
        "Shops and Establishment Registration Assistance",
        "Labour Compliance Documentation",
        "Applicable Statutory Records and Filing",
      ],
    }],
  },
  {
    title: "Business & Corporate Compliance",
    slugs: ["business-corporate-compliance"],
    coverage: [],
  },
  {
    title: "Grievance & Special Case Assistance",
    slugs: ["grievance-special-case-assistance"],
    coverage: [{
      title: "Grievance and special-case assistance includes",
      items: [
        "CPGRAM Grievance Assistance",
        "EPFO Online Grievance",
        "PMO Portal Complaint Assistance",
        "RTI Application Assistance",
        "Rejected PF Cases",
        "Complex PF and Pension Documentation",
        "Employer and Employee Consultancy",
      ],
    }],
  },
  { title: "NPS Services", slugs: ["nps-consultancy"], coverage: [] },
];

export const Route = createFileRoute("/_public/services/")({
  loader: () => getServices(),
  head: ({ loaderData, match }) => {
    if (!loaderData) return {};
    const publicUrl = match.context.nav.settings.publicUrl;
    return pageHead({
      title: "EPF, PF, ESI & Employer Services in Hyderabad | Employee EPF Care",
      description: "Explore PF withdrawal, transfer, delinking, private trust, ESI, tax, payroll and employer compliance assistance in Hyderabad, available across India.",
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
  const grouped = serviceGroups
    .map((group) => ({
      ...group,
      services: group.slugs.flatMap((slug) => {
        const service = services.find((item) => item.slug === slug);
        return service ? [service] : [];
      }),
    }))
    .filter((group) => group.services.length);
  return (
    <>
      <PageHero
        kicker="Services"
        title="Consultancy services"
        lede="Hyderabad-focused consultancy for employees, employers, HR teams and corporate organisations—with service enquiries welcome from across India. Each page explains the scope and offers a service-specific enquiry."
      />
      <div className="mx-auto max-w-6xl space-y-10 px-4 py-12">
        {grouped.map((group) => (
          <section key={group.title} aria-labelledby={`services-${group.title.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}`}>
            <h2 id={`services-${group.title.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}`} className="mb-4 font-display text-2xl font-semibold text-navy">
              {group.title}
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {group.services.map((service) => (
                <Link
                  key={service.slug}
                  to="/services/$slug"
                  params={{ slug: service.slug }}
                  className="rounded-2xl border border-line bg-card p-5 shadow-card transition-transform hover:-translate-y-0.5 hover:border-royal"
                >
                  <ServiceIcon name={service.icon} className="h-7 w-7 text-navy" />
                  <h3 className="mt-4 font-display text-xl font-semibold text-navy">{service.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-muted">{service.summary}</p>
                </Link>
              ))}
            </div>
            {group.coverage.length ? (
              <div className="mt-6 space-y-5">
                {group.coverage.map((coverage) => (
                  <div key={coverage.title}>
                    <h3 className="text-sm font-semibold text-ink">{coverage.title}</h3>
                    <ul className="mt-3 flex flex-wrap gap-2">
                      {coverage.items.map((item) => (
                        <li key={item} className="rounded-lg border border-line bg-paper px-3 py-2 text-sm leading-5 text-ink">
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            ) : null}
          </section>
        ))}
        {services.some((service) => !serviceGroups.some((group) => group.slugs.includes(service.slug))) ? (
          <section aria-labelledby="services-more">
            <h2 id="services-more" className="mb-4 font-display text-2xl font-semibold text-navy">More services</h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {services.filter((service) => !serviceGroups.some((group) => group.slugs.includes(service.slug))).map((service) => (
                <Link key={service.slug} to="/services/$slug" params={{ slug: service.slug }} className="rounded-2xl border border-line bg-card p-5 hover:border-royal">
                  <ServiceIcon name={service.icon} className="h-7 w-7 text-navy" />
                  <h3 className="mt-4 font-display text-xl font-semibold text-navy">{service.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-muted">{service.summary}</p>
                </Link>
              ))}
            </div>
          </section>
        ) : null}
      </div>
    </>
  );
}
