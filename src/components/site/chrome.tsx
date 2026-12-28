import { Link } from "@tanstack/react-router";
import { ArrowRight, ChevronDown, Mail, MapPin, Menu, MessageCircle, Phone, Plus, X } from "lucide-react";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { INDEPENDENCE, lines, safeHttp, telHref, whatsappHref } from "@/lib/site/format";
import { btn } from "@/lib/site/ui";
import type { NavData } from "@/lib/site/types";
import { ServiceIcon } from "./icon";

export function Logo({ light = false }: { light?: boolean }) {
  const ink = light ? "text-on-navy" : "text-navy";
  return (
    <span className="flex items-center gap-3">
      <svg viewBox="0 0 48 48" className="h-11 w-11 shrink-0" aria-hidden="true">
        <rect width="48" height="48" rx="14" className={light ? "fill-on-navy" : "fill-navy"} />
        <circle cx="24" cy="16" r="4" className={light ? "fill-navy" : "fill-on-navy"} />
        <circle cx="14" cy="20" r="3.2" className={light ? "fill-navy" : "fill-on-navy"} />
        <circle cx="34" cy="20" r="3.2" className={light ? "fill-navy" : "fill-on-navy"} />
        <path
          d="M10 34c2.2-4 6-6 10-6h8c4 0 7.8 2 10 6"
          fill="none"
          strokeWidth="2.4"
          strokeLinecap="round"
          className={light ? "stroke-navy" : "stroke-on-navy"}
        />
        <path d="M12 40c6-3 18-3 24 0" fill="none" strokeWidth="2.2" strokeLinecap="round" className="stroke-mark" />
      </svg>
      <span className="leading-tight">
        <span className={`block font-display text-base font-semibold ${ink}`}>Employee EPF Care</span>
        <span className={`block text-xs ${light ? "text-on-navy/80" : "text-muted"}`}>Hyderabad · PAN India</span>
      </span>
    </span>
  );
}

function Drop({ label, children }: { label: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const closeOnOutsideClick = (event: PointerEvent) => {
      if (event.target instanceof Node && !rootRef.current?.contains(event.target)) setOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  return (
    <div
      ref={rootRef}
      className="relative"
      onBlur={(event) => {
        if (!(event.relatedTarget instanceof Node) || !rootRef.current?.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      <button
        ref={triggerRef}
        type="button"
        className="inline-flex h-10 items-center gap-1 rounded-md px-3 text-sm font-semibold text-ink hover:bg-paper"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((value) => !value)}
      >
        {label}
        <ChevronDown className={cn("h-4 w-4 transition-transform duration-150", open && "rotate-180")} aria-hidden="true" />
      </button>
      {open ? (
        <nav
          id={id}
          aria-label={`${label} links`}
          className="fixed right-4 top-28 z-50 max-h-[70vh] w-80 overflow-y-auto rounded-xl border border-line bg-card p-2 shadow-card sm:w-96"
          onClick={(event) => {
            if (event.target instanceof Element && event.target.closest("a")) setOpen(false);
          }}
        >
          {children}
        </nav>
      ) : null}
    </div>
  );
}

const linkClass = "inline-flex h-10 items-center rounded-md px-3 text-sm font-semibold text-ink hover:bg-paper";
const active = "inline-flex h-10 items-center rounded-md bg-navy px-3 text-sm font-semibold text-on-navy";

export function SiteHeader({ nav }: { nav: NavData }) {
  const [open, setOpen] = useState(false);
  const [mobileServicesOpen, setMobileServicesOpen] = useState(false);
  const close = () => {
    setOpen(false);
    setMobileServicesOpen(false);
  };
  const phone = telHref(nav.settings.phone);
  const mail = nav.settings.email;

  return (
    <header className="site-header sticky top-0 z-40">
      <div className="bg-navy text-on-navy">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-2 text-sm">
          <p className="truncate">{nav.settings.topbarLabel}</p>
          <div className="hidden items-center gap-4 sm:flex">
            {mail ? (
              <a className="inline-flex items-center gap-1 hover:underline" href={`mailto:${mail}`}>
                <Mail className="h-4 w-4" aria-hidden="true" />
                {mail}
              </a>
            ) : null}
            {phone ? (
              <a className="inline-flex items-center gap-1 hover:underline" href={phone}>
                <Phone className="h-4 w-4" aria-hidden="true" />
                {nav.settings.phone}
              </a>
            ) : (
              <span className="text-on-navy/80">Contact details are set by the consultancy</span>
            )}
          </div>
        </div>
      </div>
      <div className="border-b border-line bg-card">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <Link to="/" aria-label="Employee EPF Care, home" onClick={close}>
            <Logo />
          </Link>
          <nav className="hidden items-center lg:flex" aria-label="Primary">
            <Link to="/" activeOptions={{ exact: true }} className={linkClass} activeProps={{ className: active }}>
              Home
            </Link>
            <Link to="/about" className={linkClass} activeProps={{ className: active }}>
              About Us
            </Link>
            <Drop label="Services">
              <p className="px-3 py-2 text-xs font-semibold uppercase tracking-wide text-muted">Popular services</p>
              <ul className="grid grid-cols-2 gap-1">
                {nav.services.slice(0, 6).map((service) => (
                  <li key={service.slug}>
                    <Link
                      to="/services/$slug"
                      params={{ slug: service.slug }}
                      className="flex min-h-10 items-center rounded-md px-3 py-2 text-sm leading-snug text-ink hover:bg-paper"
                    >
                      {service.title}
                    </Link>
                  </li>
                ))}
              </ul>
              <Link
                to="/services"
                className="mt-2 flex min-h-10 items-center justify-between border-t border-line px-3 pt-2 text-sm font-semibold text-royal hover:text-navy"
              >
                View all services <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Drop>
            <Drop label="Who We Serve">
              {nav.audiences.map((audience) => (
                <Link
                  key={audience.slug}
                  to="/who-we-serve"
                  hash={audience.slug}
                  className="block rounded-md px-3 py-2 text-sm text-ink hover:bg-paper"
                >
                  {audience.title}
                </Link>
              ))}
            </Drop>
            <Link to="/blog" search={{ q: "", category: "" }} className={linkClass} activeProps={{ className: active }}>
              Blog
            </Link>
            <Link to="/faq" className={linkClass} activeProps={{ className: active }}>
              FAQ
            </Link>
            <Link to="/contact" className={linkClass} activeProps={{ className: active }}>
              Contact
            </Link>
          </nav>
          <div className="flex items-center gap-2">
            <Link to="/enquiry" className={cn(btn(), "hidden sm:inline-flex")}>
              Online Enquiry <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <button
              type="button"
              className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-line lg:hidden"
              aria-expanded={open}
              aria-label={open ? "Close menu" : "Open menu"}
              onClick={() => setOpen((value) => !value)}
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
        {open ? (
          <nav className="max-h-[70vh] overflow-auto border-t border-line px-4 py-3 lg:hidden" aria-label="Mobile">
            <Link to="/" className="block py-2 font-semibold" onClick={close}>Home</Link>
            <Link to="/about" className="block py-2 font-semibold" onClick={close}>About Us</Link>
            <button
              type="button"
              className="flex min-h-11 w-full items-center justify-between py-2 text-left font-semibold"
              aria-expanded={mobileServicesOpen}
              onClick={() => setMobileServicesOpen((value) => !value)}
            >
              Services
              <ChevronDown className={cn("h-4 w-4 transition-transform duration-150", mobileServicesOpen && "rotate-180")} aria-hidden="true" />
            </button>
            {mobileServicesOpen ? (
              <ul className="border-l border-line pl-3">
                {nav.services.map((service) => (
                  <li key={service.slug}>
                    <Link
                      to="/services/$slug"
                      params={{ slug: service.slug }}
                      className="flex min-h-10 items-center py-2 text-sm"
                      onClick={close}
                    >
                      {service.title}
                    </Link>
                  </li>
                ))}
                <li>
                  <Link to="/services" className="flex min-h-10 items-center py-2 text-sm font-semibold text-royal" onClick={close}>
                    View all services
                  </Link>
                </li>
              </ul>
            ) : null}
            <Link to="/who-we-serve" className="mt-3 block py-2 font-semibold" onClick={close}>Who We Serve</Link>
            <Link to="/blog" search={{ q: "", category: "" }} className="block py-2 font-semibold" onClick={close}>Blog</Link>
            <Link to="/faq" className="block py-2 font-semibold" onClick={close}>FAQ</Link>
            <Link to="/contact" className="block py-2 font-semibold" onClick={close}>Contact</Link>
            <Link to="/enquiry" className={`${btn()} mt-3 w-full`} onClick={close}>Online Enquiry</Link>
          </nav>
        ) : null}
      </div>
    </header>
  );
}

export function SiteFooter({ nav }: { nav: NavData }) {
  const year = new Date().getFullYear();
  const socials = [
    ["LinkedIn", nav.settings.linkedin],
    ["Facebook", nav.settings.facebook],
    ["YouTube", nav.settings.youtube],
    ["Instagram", nav.settings.instagram],
  ].filter((entry): entry is [string, string] => Boolean(safeHttp(entry[1] ?? "")));
  const phone = telHref(nav.settings.phone);
  return (
    <footer className="site-footer bg-navy text-on-navy">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Link
            to="/"
            aria-label="Employee EPF Care, home"
            className="mb-1 inline-flex overflow-hidden rounded-lg bg-card p-1 shadow-sm"
          >
            <img
              src="/employee-epf-care.png"
              alt="Employee EPF Care company logo"
              width={1536}
              height={1024}
              className="h-24 w-60 object-cover object-center"
              loading="lazy"
              decoding="async"
            />
          </Link>
          <p className="mt-4 text-sm leading-6 text-on-navy/85">{nav.settings.footerBlurb}</p>
        </div>
        <div>
          <h2 className="text-sm font-semibold">Quick links</h2>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link to="/" className="hover:underline">Home</Link></li>
            <li><Link to="/about" className="hover:underline">About Us</Link></li>
            <li><Link to="/services" className="hover:underline">Services</Link></li>
            <li><Link to="/blog" search={{ q: "", category: "" }} className="hover:underline">Blog</Link></li>
            <li><Link to="/who-we-serve" className="hover:underline">Who we serve</Link></li>
            <li><Link to="/faq" className="hover:underline">FAQ</Link></li>
            <li><Link to="/contact" className="hover:underline">Contact</Link></li>
            <li><Link to="/enquiry" className="hover:underline">Online Enquiry</Link></li>
          </ul>
        </div>
        <div>
          <h2 className="text-sm font-semibold">Services</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {nav.services.slice(0, 6).map((service) => (
              <li key={service.slug}>
                <Link to="/services/$slug" params={{ slug: service.slug }} className="hover:underline">
                  {service.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="text-sm font-semibold">Contact</h2>
          <ul className="mt-3 space-y-2 text-sm text-on-navy/90">
            {phone ? (
              <li className="flex gap-2"><Phone className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" /><a href={phone}>{nav.settings.phone}</a></li>
            ) : (
              <li>Phone will appear here once the consultancy adds a verified number.</li>
            )}
            {nav.settings.email ? (
              <li className="flex gap-2"><Mail className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" /><a href={`mailto:${nav.settings.email}`}>{nav.settings.email}</a></li>
            ) : null}
            {nav.settings.address ? (
              <li className="flex gap-2"><MapPin className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />{nav.settings.address}</li>
            ) : null}
          </ul>
          {socials.length ? (
            <ul className="mt-4 flex flex-wrap gap-3 text-sm">
              {socials.map(([label, href]) => (
                <li key={label}><a className="underline" href={safeHttp(href)} target="_blank" rel="noopener noreferrer">{label}</a></li>
              ))}
            </ul>
          ) : null}
          <NewsletterForm />
        </div>
      </div>
      <div className="border-t border-on-navy/15">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-4 text-xs text-on-navy/75 sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} {nav.settings.brandName}</p>
          <p className="flex flex-wrap gap-x-3 gap-y-1">
            <Link to="/privacy" className="hover:underline">Privacy Policy</Link>
            <Link to="/terms" className="hover:underline">Terms & Conditions</Link>
            <Link to="/disclaimer" className="hover:underline">Disclaimer</Link>
            <Link to="/refund" className="hover:underline">Refund Policy</Link>
            <Link to="/admin" rel="nofollow" className="hover:underline">Staff</Link>
          </p>
        </div>
        <p className="mx-auto max-w-6xl px-4 pb-6 text-xs leading-5 text-on-navy/70">{INDEPENDENCE}</p>
      </div>
    </footer>
  );
}

function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  return (
    <form
      className="mt-5"
      onSubmit={(event) => {
        event.preventDefault();
        void import("@/lib/site/public-api").then(({ subscribeNewsletter }) =>
          subscribeNewsletter({ data: email }).then((result) => {
            setMessage(result.ok ? "Saved. We will use this only for consultancy updates." : result.error);
            if (result.ok) setEmail("");
          }),
        );
      }}
    >
      <label htmlFor="newsletter-email" className="text-sm font-semibold">Updates by email</label>
      <div className="mt-2 flex gap-2">
        <input
          id="newsletter-email"
          type="email"
          required
          value={email}
          suppressHydrationWarning
          onChange={(event) => setEmail(event.target.value)}
          placeholder="Your email"
          className="h-11 min-w-0 flex-1 rounded-md border border-on-navy/20 bg-card px-3 text-sm text-ink"
        />
        <button type="submit" className="h-11 rounded-md bg-royal px-4 text-sm font-semibold text-on-navy">
          Save
        </button>
      </div>
      {message ? <p className="mt-2 text-xs">{message}</p> : null}
    </form>
  );
}

export function WhatsAppFloat({ nav }: { nav: NavData }) {
  const href = whatsappHref(nav.settings.whatsapp, nav.settings.whatsappMessage);
  if (!href) return null;
  return (
    <a
      href={href}
      className="fixed bottom-5 right-5 z-40 inline-flex h-14 items-center gap-2 rounded-full bg-green px-5 text-sm font-semibold text-on-navy shadow-card transition-transform hover:-translate-y-0.5"
      target="_blank"
      rel="noreferrer"
    >
      <MessageCircle className="h-5 w-5" aria-hidden="true" />
      WhatsApp
    </a>
  );
}

export function FaqList({ items }: { items: { id?: number; question: string; answer: string }[] }) {
  return (
    <div className="divide-y divide-line rounded-xl border border-line">
      {items.map((faq, index) => (
        <details key={faq.id ?? faq.question} className="group" {...(index === 0 ? { open: true } : {})}>
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-left text-sm font-semibold text-ink [&::-webkit-details-marker]:hidden">
            {faq.question}
            <Plus className="h-4 w-4 shrink-0 transition-transform group-open:rotate-45" aria-hidden="true" />
          </summary>
          <p className="px-4 pb-4 text-sm leading-6 text-muted">{faq.answer}</p>
        </details>
      ))}
    </div>
  );
}

export function PageHero({ kicker, title, lede }: { kicker?: string; title: string; lede?: string }) {
  return (
    <section className="border-b border-line bg-paper">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:py-16">
        {kicker ? (
          <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.16em] text-royal">
            <span className="h-px w-9 bg-mark" aria-hidden="true" />
            {kicker}
          </p>
        ) : null}
        <h1 className="mt-3 max-w-3xl font-display text-4xl font-semibold leading-tight text-navy sm:text-5xl">{title}</h1>
        {lede ? <p className="mt-4 max-w-2xl text-lg leading-8 text-muted">{lede}</p> : null}
      </div>
    </section>
  );
}

export function JsonLd({ data }: { data: unknown }) {
  const json = JSON.stringify(data).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}

export function Analytics({ gaId }: { gaId: string }) {
  if (!/^G-[A-Z0-9]+$/.test(gaId) && !/^GTM-[A-Z0-9]+$/.test(gaId)) return null;
  if (gaId.startsWith("GTM-")) return null;
  const script = `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${gaId}');`;
  return (
    <>
      <script async src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`} />
      <script dangerouslySetInnerHTML={{ __html: script }} />
    </>
  );
}

export function Breadcrumb({ items }: { items: { label: string; href?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="text-sm text-muted">
      <ol className="flex flex-wrap gap-2">
        {items.map((item, index) => (
          <li key={item.label} className="flex gap-2">
            {index > 0 ? <span aria-hidden="true">/</span> : null}
            {item.href ? (
              <a href={item.href} className="text-royal hover:underline">{item.label}</a>
            ) : (
              <span className="text-ink">{item.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function CheckList({ text }: { text: string }) {
  return (
    <ul className="space-y-3">
      {lines(text).map((line) => (
        <li key={line} className="flex gap-3 text-ink">
          <ServiceIcon name="BadgeCheck" className="mt-1 h-5 w-5 shrink-0 text-royal" />
          <span>{line}</span>
        </li>
      ))}
    </ul>
  );
}
