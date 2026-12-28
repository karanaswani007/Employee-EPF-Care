import { Link } from "@tanstack/react-router";
import { ArrowRight, Check, MapPin, MessageCircle, Pause, Phone, Play, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { lines, parseProcess, safeImageUrl, telHref, whatsappHref } from "@/lib/site/format";
import { btn } from "@/lib/site/ui";
import type { FaqItem, NavData, PostCard, ServiceCard, Testimonial } from "@/lib/site/types";
import { CheckList, FaqList } from "./chrome";
import { ServiceIcon } from "./icon";

const partnerLogos = [
  { name: "Wipro", src: "/companies/wipro.svg", kind: "wordmark" },
  { name: "Adecco", src: "/companies/adecco.png", kind: "symbol" },
  { name: "HCLTech", src: "/companies/hcltech.svg", kind: "wordmark" },
  { name: "TCS", src: "/companies/tcs.svg", kind: "symbol" },
  { name: "Shriram Finance", src: "/companies/shriram-finance.png", kind: "symbol" },
] as const;

export function HomePage({
  nav,
  featured,
  posts,
  faqs,
  testimonials,
}: {
  nav: NavData;
  featured: ServiceCard[];
  posts: PostCard[];
  faqs: FaqItem[];
  testimonials: Testimonial[];
}) {
  const settings = nav.settings;
  const steps = parseProcess(settings.processJson);
  const phone = telHref(settings.phone);
  const whatsapp = whatsappHref(settings.whatsapp, settings.whatsappMessage);
  const founderPhoto = safeImageUrl(settings.founderPhoto);
  const employeeServiceSlugs = ["pf-consultant-hyderabad", "pf-withdrawal-assistance", "pf-transfer-assistance", "pf-delinking-hyderabad", "epfo-claim-rejection-hyderabad", "private-pf-trust-consultancy"];
  const employerServiceSlugs = ["pf-esi-employer-services-hyderabad", "employer-compliance", "esi-consultant-hyderabad", "payroll-management", "labour-law-statutory-compliance", "business-corporate-compliance"];
  return (
    <>
      <section className="home-hero">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-12 lg:grid-cols-2 lg:py-16">
          <div>
            <p className="text-sm font-semibold text-royal">{settings.heroKicker}</p>
            <h1 className="mt-3 font-display text-4xl font-semibold leading-tight text-navy sm:text-5xl">
              {settings.heroHeading}
            </h1>
            <span className="mt-4 block h-1 w-16 bg-mark" />
            <p className="mt-5 max-w-xl text-lg text-muted">{settings.heroSub}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/services" className={btn()}>
                {settings.ctaPrimary} <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link to="/contact" className={btn("secondary")}>{settings.ctaSecondary}</Link>
              {phone ? <a href={phone} className={btn("secondary")}><Phone className="h-4 w-4" aria-hidden="true" /> Call now</a> : null}
              {whatsapp ? <a href={whatsapp} className={btn("secondary")}><MessageCircle className="h-4 w-4" aria-hidden="true" /> WhatsApp</a> : null}
            </div>
          </div>
          <HeroPanel />
        </div>
      </section>

      <CompanyLogoMarquee />

      <section className="mx-auto max-w-6xl px-4 py-12 sm:py-16" aria-labelledby="local-service-title">
        <div className="rounded-3xl border border-line bg-paper p-6 sm:p-8">
          <div className="flex items-start gap-3">
            <MapPin className="mt-1 h-6 w-6 shrink-0 text-royal" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold text-royal">Hyderabad is our primary market</p>
              <h2 id="local-service-title" className="mt-1 font-display text-2xl font-semibold text-navy sm:text-3xl">
                Local understanding. Support across India.
              </h2>
              <p className="mt-3 max-w-3xl leading-7 text-muted">
                Get independent help with PF, EPFO, ESI, payroll and employer compliance in Hyderabad. We also accept enquiries from employees and organisations in other Indian cities.
              </p>
            </div>
          </div>
          <div className="mt-7 grid gap-5 md:grid-cols-2">
            <ServiceAudience
              title="For employees"
              description="Withdrawal, transfer, UAN and KYC, PF delinking, private trust, pension and claim rejection questions."
              slugs={employeeServiceSlugs}
              services={nav.services}
              customerType="Individual Employee"
            />
            <ServiceAudience
              title="For employers & organisations"
              description="PF and ESI registration, ECR workflow, payroll, employee records, statutory returns and HR support."
              slugs={employerServiceSlugs}
              services={nav.services}
              customerType="Employer"
            />
          </div>
        </div>
      </section>

      <section className="border-y border-line bg-paper" aria-label="Featured services">
        <div className="mx-auto grid max-w-6xl grid-cols-2 md:grid-cols-3 lg:grid-cols-6">
          {featured.map((service) => (
            <Link
              key={service.slug}
              to="/services/$slug"
              params={{ slug: service.slug }}
              className="group flex flex-col items-center gap-3 border-line px-3 py-6 text-center transition-colors hover:bg-card sm:border-l"
            >
              <ServiceIcon name={service.icon} className="h-8 w-8 text-navy transition-colors group-hover:text-royal" />
              <span className="text-sm font-semibold text-ink group-hover:text-navy">{service.title}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-8 px-4 py-14 lg:grid-cols-12">
        <AboutPanel />
        <div className="lg:col-span-5">
          <p className="text-sm font-semibold text-royal">About {settings.brandName}</p>
          <h2 className="mt-2 font-display text-3xl font-semibold text-navy">{settings.aboutHeading}</h2>
          <p className="mt-4 text-base leading-7 text-ink">{settings.aboutBody}</p>
          <Link to="/about" className={`${btn()} mt-6`}>
            Know more about us <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
        <div className="grid gap-4 lg:col-span-3">
          <article className="rounded-2xl border border-line bg-paper p-5">
            <h3 className="font-display text-lg font-semibold text-navy">Our vision</h3>
            <p className="mt-2 text-sm leading-6 text-ink">{settings.vision}</p>
          </article>
          <article className="rounded-2xl border border-line bg-paper p-5">
            <h3 className="font-display text-lg font-semibold text-navy">Our mission</h3>
            <p className="mt-2 text-sm leading-6 text-ink">{settings.mission}</p>
          </article>
        </div>
      </section>

      <section className="border-t border-line bg-paper">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 lg:grid-cols-2">
          <div>
            <h2 className="font-display text-3xl font-semibold text-navy">Why connect with us</h2>
            <div className="mt-6">
              <CheckList text={settings.whyPoints} />
            </div>
          </div>
          <div>
            <h2 className="font-display text-3xl font-semibold text-navy">Our working process</h2>
            <p className="mt-2 text-sm text-muted">A short path from question to a clear next step.</p>
            <ol className="mt-6 grid gap-3 sm:grid-cols-2">
              {steps.map((step, index) => (
                <li key={step.title} className="rounded-2xl border border-line bg-card p-4">
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-navy text-sm font-semibold text-on-navy">
                    {index + 1}
                  </span>
                  <h3 className="mt-3 font-semibold text-ink">{step.title}</h3>
                  <p className="mt-1 text-sm text-muted">{step.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14" aria-labelledby="founder-title">
        <div className={`grid items-center gap-6 rounded-2xl border border-line bg-paper p-6 shadow-card sm:p-8 ${founderPhoto ? "sm:grid-cols-[176px_minmax(0,1fr)]" : ""}`}>
          {founderPhoto ? (
            <img src={founderPhoto} alt={`${settings.founderName}, ${settings.founderRole}`} className="mx-auto h-44 w-44 rounded-2xl object-cover" loading="lazy" decoding="async" />
          ) : null}
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-3">
              <p className="text-sm font-semibold text-royal">{settings.founderRole}</p>
              <span className="inline-flex min-h-8 items-center gap-1.5 rounded-full border border-line bg-card px-3 text-xs font-semibold text-muted">
                <MapPin className="h-3.5 w-3.5 text-royal" aria-hidden="true" />
                Hyderabad · PAN India
              </span>
            </div>
            <h2 id="founder-title" className="mt-2 font-display text-3xl font-semibold text-navy sm:text-4xl">{settings.founderName}</h2>
            <p className="mt-4 max-w-3xl text-base leading-7 text-ink">{settings.founderBio}</p>
            <Link to="/about" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-royal hover:underline">
              Meet the founder <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <section className="border-t border-line">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-14 lg:grid-cols-3">
          <div>
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-2xl font-semibold text-navy">Latest articles</h2>
              <Link to="/blog" search={{ q: "", category: "" }} className="text-sm font-semibold text-royal">View all</Link>
            </div>
            <ul className="mt-4 space-y-4">
              {posts.map((post) => (
                <li key={post.slug}>
                  <Link to="/blog/$slug" params={{ slug: post.slug }} className="group block rounded-xl border border-line p-4 hover:border-royal">
                    <p className="text-xs font-semibold uppercase tracking-wide text-royal">{post.category}</p>
                    <h3 className="mt-1 font-semibold text-ink group-hover:text-navy">{post.title}</h3>
                    <p className="mt-2 text-xs text-muted">{post.publishedLabel} · {post.readingMinutes} min read</p>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-2xl font-semibold text-navy">Questions</h2>
              <Link to="/faq" className="text-sm font-semibold text-royal">View all</Link>
            </div>
            <div className="mt-4">
              <FaqList items={faqs} />
            </div>
          </div>
          <aside className="rounded-2xl bg-navy p-6 text-on-navy">
            <h2 className="font-display text-2xl font-semibold">{settings.bannerTitle}</h2>
            <p className="mt-3 text-sm leading-6 text-on-navy/85">{settings.bannerBody}</p>
            <Link to="/contact" className={`${btn("light")} mt-6`}>
              {settings.ctaSecondary} <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </aside>
        </div>
      </section>

      {testimonials.length ? (
        <section className="border-t border-line bg-paper">
          <div className="mx-auto max-w-6xl px-4 py-14">
            <h2 className="font-display text-3xl font-semibold text-navy">What clients have agreed we may publish</h2>
            <ul className="mt-6 grid gap-4 md:grid-cols-2">
              {testimonials.map((item) => (
                <li key={item.id} className="rounded-2xl border border-line bg-card p-5">
                  <blockquote className="text-ink">“{item.quote}”</blockquote>
                  <p className="mt-3 text-sm font-semibold">{item.name}</p>
                  <p className="text-sm text-muted">{item.role}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      <section className="mx-auto max-w-6xl px-4 pb-16">
        <div className="rounded-2xl bg-paper px-6 py-8">
          <h2 className="font-display text-2xl font-semibold text-navy">Who we serve</h2>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {nav.audiences.map((audience) => (
              <li key={audience.slug}>
                <Link to="/who-we-serve" hash={audience.slug} className="block rounded-xl border border-line bg-card px-4 py-4 font-semibold hover:border-royal">
                  {audience.title}
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm text-muted">{lines(settings.approach)[0]}</p>
        </div>
      </section>
    </>
  );
}

function ServiceAudience({
  title,
  description,
  slugs,
  services,
  customerType,
}: {
  title: string;
  description: string;
  slugs: string[];
  services: NavData["services"];
  customerType: string;
}) {
  const cards = slugs.flatMap((slug) => {
    const service = services.find((item) => item.slug === slug);
    return service ? [service] : [];
  });
  return (
    <article className="rounded-2xl border border-line bg-card p-5">
      <h3 className="font-display text-xl font-semibold text-navy">{title}</h3>
      <p className="mt-2 text-sm leading-6 text-muted">{description}</p>
      <ul className="mt-4 grid gap-2 sm:grid-cols-2">
        {cards.map((service) => (
          <li key={service.slug}>
            <Link to="/services/$slug" params={{ slug: service.slug }} className="flex min-h-11 items-center gap-2 rounded-lg border border-line px-3 py-2 text-sm font-semibold text-ink hover:border-royal hover:text-royal">
              <ServiceIcon name={service.icon} className="h-4 w-4 shrink-0 text-royal" />
              <span>{service.title}</span>
            </Link>
          </li>
        ))}
      </ul>
      <a href={`/enquiry?customerType=${encodeURIComponent(customerType)}`} className="mt-4 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-royal hover:underline">
        Send {customerType === "Employer" ? "an employer" : "an employee"} enquiry <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </a>
    </article>
  );
}

function CompanyLogoMarquee() {
  const [paused, setPaused] = useState(false);

  return (
    <section className="brand-marquee px-4 py-6 sm:py-8" aria-labelledby="brand-marquee-title" data-paused={paused}>
      <div className="mx-auto max-w-6xl">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-royal">Private PF trust enquiries</p>
            <h2 id="brand-marquee-title" className="mt-1 font-display text-xl font-semibold text-navy">
              Employer names people ask us about
            </h2>
          </div>
          <button
            type="button"
            className="brand-marquee__control inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-md border border-line bg-card text-navy hover:bg-paper"
            aria-label={paused ? "Resume logo movement" : "Pause logo movement"}
            aria-pressed={paused}
            onClick={() => setPaused((value) => !value)}
          >
            {paused ? <Play className="h-4 w-4" aria-hidden="true" /> : <Pause className="h-4 w-4" aria-hidden="true" />}
          </button>
        </div>

        <div className="brand-marquee__viewport mt-4" role="region" aria-label="Employer names relevant to private PF trust enquiries" tabIndex={0}>
          <div className="brand-marquee__track">
            <CompanyLogoSet />
            <CompanyLogoSet duplicate />
          </div>
        </div>
        <p className="mt-2 text-xs text-muted">
          Names are shown only to help identify the type of private-trust query. Employee EPF Care is not affiliated with or endorsed by these employers or trusts.
          Other organisations people may ask about include IndusInd Bank, Raymond and TeamLease.
        </p>
      </div>
    </section>
  );
}

function CompanyLogoSet({ duplicate = false }: { duplicate?: boolean }) {
  return (
    <ul className="brand-marquee__set" aria-label={duplicate ? undefined : "Private PF trust employer names"} aria-hidden={duplicate || undefined}>
      {partnerLogos.map((partner) => (
        <li key={partner.name} className="flex h-16 min-w-40 items-center justify-center gap-3 px-2">
          <img
            src={partner.src}
            alt={duplicate || partner.kind === "symbol" ? "" : partner.name}
            className={partner.kind === "wordmark" ? "h-10 w-36 object-contain" : "h-11 w-11 object-contain"}
            loading="lazy"
            decoding="async"
          />
          {partner.kind === "symbol" ? (
            <span className="text-sm font-semibold text-navy">{partner.name}</span>
          ) : null}
        </li>
      ))}
    </ul>
  );
}

function HeroPanel() {
  return (
    <aside className="overflow-hidden rounded-2xl border border-line bg-card shadow-card">
      <img
        src="/employee-epf-care.png"
        alt="Employee EPF Care company logo"
        width={1536}
        height={1024}
        className="block h-auto w-full"
        fetchPriority="high"
      />
      <div className="border-t border-line px-5 py-4 sm:px-6 sm:py-5">
        <p className="text-sm font-semibold text-navy">Independent consultancy</p>
        <p className="mt-1 text-sm leading-6 text-muted">
          Guidance for PF, ESI, payroll and employer compliance. Not a government seal and not a guaranteed claim.
        </p>
      </div>
    </aside>
  );
}

function AboutPanel() {
  return (
    <aside aria-labelledby="about-card-title" className="flex min-h-80 flex-col justify-between rounded-2xl border border-line bg-paper p-6 shadow-card lg:col-span-4 sm:p-8">
      <div>
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-royal">Independent consultancy</p>
            <h3 id="about-card-title" className="mt-2 max-w-xs font-display text-2xl font-semibold leading-tight text-navy">
              Support for work and compliance questions.
            </h3>
          </div>
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-navy text-on-navy">
            <ShieldCheck className="h-6 w-6" aria-hidden="true" />
          </span>
        </div>

        <div className="mt-6 rounded-xl border border-line bg-card p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">Areas of support</p>
          <ul className="mt-3 space-y-3">
            {["EPFO & employee PF", "ESI & employer compliance", "Payroll & HR support"].map((item) => (
              <li key={item} className="flex items-center gap-3 text-sm font-semibold text-ink">
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-paper text-royal">
                  <Check className="h-4 w-4" aria-hidden="true" />
                </span>
                {item}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-6 flex items-center gap-3 rounded-xl bg-navy p-4 text-on-navy">
        <MapPin className="h-5 w-5 shrink-0 text-mark" aria-hidden="true" />
        <div>
          <p className="text-sm font-semibold">Hyderabad-focused</p>
          <p className="text-sm text-on-navy/80">Support available across India</p>
        </div>
      </div>
    </aside>
  );
}
