import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Compass,
  Eye,
  Facebook,
  Instagram,
  Linkedin,
  ShieldCheck,
  Youtube,
} from "lucide-react";
import { PageHero } from "@/components/site/chrome";
import { RichText } from "@/components/site/rich";
import { btn } from "@/lib/site/ui";
import { INDEPENDENCE, lines, safeHttp, safeImageUrl } from "@/lib/site/format";
import { absoluteUrl, breadcrumbLd, pageHead, plainText } from "@/lib/site/seo";

export const Route = createFileRoute("/_public/about")({
  head: ({ match }) => {
    const settings = match.context.nav.settings;
    const url = absoluteUrl(settings.publicUrl, "/about");
    const founderImage = safeHttp(settings.founderPhoto);
    const founderSocials = [
      settings.founderLinkedin,
      settings.founderFacebook,
      settings.founderYoutube,
      settings.founderInstagram,
    ].map(safeHttp).filter(Boolean);
    return pageHead({
      title: `About ${settings.brandName}`,
      description: plainText(settings.aboutBody) || settings.tagline,
      path: "/about",
      publicUrl: settings.publicUrl,
      jsonLd: [
        breadcrumbLd([
          { name: "Home", url: absoluteUrl(settings.publicUrl, "/") },
          { name: "About", url },
        ]),
        {
          "@context": "https://schema.org",
          "@type": "AboutPage",
          name: `About ${settings.brandName}`,
          url,
          mainEntity: {
            "@type": "Person",
            name: settings.founderName,
            jobTitle: settings.founderRole,
            description: plainText(settings.founderBio, 300),
            worksFor: { "@type": "ProfessionalService", name: settings.brandName },
            ...(founderImage ? { image: founderImage } : {}),
            ...(founderSocials.length ? { sameAs: founderSocials } : {}),
          },
        },
      ],
    });
  },
  component: About,
});

function About() {
  const { settings } = Route.useRouteContext().nav;
  const founderImage = safeImageUrl(settings.founderPhoto);
  const founderSocials = [
    { label: "LinkedIn", href: safeHttp(settings.founderLinkedin), Icon: Linkedin },
    { label: "Facebook", href: safeHttp(settings.founderFacebook), Icon: Facebook },
    { label: "YouTube", href: safeHttp(settings.founderYoutube), Icon: Youtube },
    { label: "Instagram", href: safeHttp(settings.founderInstagram), Icon: Instagram },
  ].filter((social) => social.href);
  const initials =
    settings.founderName
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0] ?? "")
      .join("")
      .toUpperCase() || "EPF";

  return (
    <>
      <PageHero kicker="About us" title={settings.aboutHeading} lede={settings.tagline} />
      <article className="mx-auto max-w-6xl px-4 py-12 sm:py-16">
        <section className="grid gap-6 lg:grid-cols-[1.25fr_0.75fr]">
          <div className="rounded-3xl border border-line bg-card p-6 shadow-card sm:p-8">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-royal">Our story</p>
            <h2 className="mt-3 font-display text-3xl font-semibold text-navy">
              Independent guidance, grounded in clarity
            </h2>
            <RichText text={settings.aboutBody} className="mt-4 max-w-3xl" />
          </div>
          <aside className="rounded-3xl bg-navy p-6 text-on-navy shadow-card sm:p-8">
            <ShieldCheck className="h-8 w-8 text-mark" aria-hidden="true" />
            <p className="mt-5 text-xs font-semibold uppercase tracking-[0.16em] text-mark">Our independence</p>
            <p className="mt-3 font-display text-xl font-semibold">Clear boundaries build trust.</p>
            <p className="mt-3 text-sm leading-7 text-on-navy/85">{INDEPENDENCE}</p>
          </aside>
        </section>

        <section className="mt-14" aria-labelledby="founder-profile-title">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-royal">Leadership</p>
            <h2 id="founder-profile-title" className="mt-2 font-display text-3xl font-semibold text-navy sm:text-4xl">
              Meet the founder
            </h2>
            <p className="mt-3 text-muted">The person behind Employee EPF Care and its commitment to clear, independent guidance.</p>
          </div>
          <div className="mt-6 grid overflow-hidden rounded-3xl border border-line bg-card shadow-card lg:grid-cols-[minmax(260px,0.8fr)_1.2fr]">
            <div className="relative min-h-72 overflow-hidden bg-paper lg:min-h-[390px]">
              {founderImage ? (
                <img
                  src={founderImage}
                  alt={`${settings.founderName}, ${settings.founderRole}`}
                  className="absolute inset-0 h-full w-full object-cover"
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="absolute inset-0 grid place-items-center bg-gradient-to-br from-paper to-card">
                  <span className="grid h-36 w-36 place-items-center rounded-full border border-mark bg-card font-display text-4xl font-semibold text-navy shadow-card">
                    {initials}
                  </span>
                </div>
              )}
              <span className="absolute bottom-4 left-4 rounded-full border border-line bg-card/95 px-3 py-1 text-xs font-semibold text-navy">
                Employee EPF Care
              </span>
            </div>
            <div className="p-6 sm:p-8 lg:p-10">
              <p className="text-sm font-semibold text-royal">{settings.founderRole}</p>
              <h3 className="mt-1 font-display text-3xl font-semibold text-navy sm:text-4xl">{settings.founderName}</h3>
              <RichText text={settings.founderBio} className="mt-4 max-w-3xl" />
              {founderSocials.length ? (
                <ul className="mt-6 flex flex-wrap gap-2" aria-label={`${settings.founderName} social profiles`}>
                  {founderSocials.map(({ label, href, Icon }) => (
                    <li key={label}>
                      <a
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${label} profile for ${settings.founderName}`}
                        className="inline-flex min-h-10 items-center gap-2 rounded-full border border-line bg-card px-4 text-sm font-semibold text-navy transition-colors hover:border-mark hover:bg-paper"
                      >
                        <Icon className="h-4 w-4" aria-hidden="true" />
                        {label}
                      </a>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          </div>
        </section>

        <section className="mt-14 grid gap-5 md:grid-cols-2" aria-label="Our mission and vision">
          <article className="relative isolate overflow-hidden rounded-3xl border border-line bg-paper p-6 shadow-card sm:p-8">
            <span className="pointer-events-none absolute -right-12 -top-14 h-44 w-44 rounded-full border border-mark/25" aria-hidden="true" />
            <div className="relative">
              <div className="flex items-center gap-3">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-card text-navy shadow-sm">
                  <Compass className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="text-xs font-semibold uppercase tracking-[0.16em] text-royal">01 · Purpose</span>
              </div>
              <h2 className="mt-6 font-display text-2xl font-semibold text-navy">Our mission</h2>
              <p className="mt-3 text-lg leading-8 text-ink">{settings.mission}</p>
            </div>
          </article>
          <article className="relative isolate overflow-hidden rounded-3xl bg-navy p-6 text-on-navy shadow-card sm:p-8">
            <span className="pointer-events-none absolute -right-12 -top-14 h-44 w-44 rounded-full border border-on-navy/15" aria-hidden="true" />
            <div className="relative">
              <div className="flex items-center gap-3">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-mark text-navy-deep shadow-sm">
                  <Eye className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="text-xs font-semibold uppercase tracking-[0.16em] text-mark">02 · Direction</span>
              </div>
              <h2 className="mt-6 font-display text-2xl font-semibold">Our vision</h2>
              <p className="mt-3 text-lg leading-8 text-on-navy/90">{settings.vision}</p>
            </div>
          </article>
        </section>

        <section className="mt-14 grid gap-6 lg:grid-cols-2">
          <div className="rounded-3xl border border-line bg-card p-6 shadow-card sm:p-8">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-royal">What guides us</p>
            <h2 className="mt-2 font-display text-2xl font-semibold text-navy">Our core values</h2>
            <ul className="mt-5 grid gap-3 sm:grid-cols-2">
              {lines(settings.valuesText).map((value, index) => (
                <li key={`${index}-${value}`} className="flex items-start gap-3 rounded-xl border border-line bg-paper p-4">
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-card text-xs font-bold text-royal">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="text-sm leading-6 text-ink">{value}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-3xl border border-line bg-paper p-6 sm:p-8">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-royal">Our approach</p>
            <h2 className="mt-2 font-display text-2xl font-semibold text-navy">A clear next step, without false promises</h2>
            <p className="mt-4 leading-7 text-ink">{settings.approach}</p>
            <div className="mt-6 border-t border-line pt-5">
              <h3 className="font-display text-xl font-semibold text-navy">Why connect with us</h3>
              <p className="mt-2 leading-7 text-muted">{settings.whyConnect}</p>
              <Link to="/contact" className={`${btn()} mt-6`}>
                Contact our experts <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>
      </article>
    </>
  );
}
