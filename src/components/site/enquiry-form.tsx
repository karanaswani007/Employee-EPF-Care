import { useEffect, useState, type ReactNode } from "react";
import { submitEnquiry } from "@/lib/site/public-api";
import { fieldClass } from "@/lib/site/ui";
import type { NavService } from "@/lib/site/types";
import { contactMethods, customerTypes, enquirySchema, fieldErrors, INDIA_STATES } from "@/lib/site/validation";
import { whatsappHref } from "@/lib/site/format";

type Props = {
  services: NavService[];
  source: string;
  defaultService?: string;
  whatsapp?: string;
  whatsappMessage?: string;
};

const empty = {
  fullName: "",
  mobile: "",
  email: "",
  customerType: "Individual Employee" as (typeof customerTypes)[number],
  serviceSlug: "general",
  state: "",
  city: "",
  contactMethod: "Phone" as (typeof contactMethods)[number],
  message: "",
  consent: false,
  companyWebsite: "",
};

export function EnquiryForm({ services, source, defaultService, whatsapp = "", whatsappMessage = "" }: Props) {
  const [form, setForm] = useState({ ...empty, serviceSlug: defaultService || "general" });
  const [utm, setUtm] = useState({ utmSource: "", utmMedium: "", utmCampaign: "", utmContent: "", utmTerm: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, setPending] = useState(false);
  const [reference, setReference] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setUtm({
      utmSource: params.get("utm_source") ?? "",
      utmMedium: params.get("utm_medium") ?? "",
      utmCampaign: params.get("utm_campaign") ?? "",
      utmContent: params.get("utm_content") ?? "",
      utmTerm: params.get("utm_term") ?? "",
    });
    const requested = params.get("service");
    if (requested && services.some((service) => service.slug === requested)) {
      setForm((current) => ({ ...current, serviceSlug: requested }));
    }
    const requestedType = params.get("customerType");
    const matchingType = customerTypes.find((type) => type === requestedType);
    if (matchingType) {
      setForm((current) => ({ ...current, customerType: matchingType }));
    }
  }, [services]);

  function set<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  if (reference) {
    const wa = whatsappHref(whatsapp, `${whatsappMessage} Reference ${reference}`.trim());
    return (
      <div className="rounded-2xl border border-line bg-paper p-6" role="status">
        <h2 className="font-display text-2xl font-semibold text-navy">Enquiry received</h2>
        <p className="mt-2 text-ink">Your reference number is <strong className="tabular-nums">{reference}</strong>.</p>
        <p className="mt-2 text-sm text-muted">
          A consultant will use the contact method you chose. Emails are not sent automatically until a mail provider is connected.
        </p>
        {wa ? (
          <a href={wa} className="mt-4 inline-flex h-11 items-center rounded-md bg-navy px-4 text-sm font-semibold text-on-navy">
            Continue on WhatsApp
          </a>
        ) : null}
      </div>
    );
  }

  return (
    <form
      className="grid gap-4"
      autoComplete="off"
      onSubmit={(event) => {
        event.preventDefault();
        setError("");
        const payload = { ...form, ...utm, source, consent: form.consent ? true : false };
        const parsed = enquirySchema.safeParse(payload);
        if (!parsed.success) {
          setErrors(fieldErrors(parsed.error));
          setError("Please correct the highlighted fields.");
          return;
        }
        setErrors({});
        setPending(true);
        void submitEnquiry({ data: payload })
          .then((result) => {
            if (result.ok) setReference(result.reference);
            else {
              setError(result.error);
              setErrors(result.fields ?? {});
            }
          })
          .catch(() => setError("The enquiry could not be saved. Please try again."))
          .finally(() => setPending(false));
      }}
      noValidate
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Full name" error={errors.fullName}>
          <input className={fieldClass()} value={form.fullName} onChange={(event) => set("fullName", event.target.value)} required autoComplete="name" />
        </Field>
        <Field label="Mobile number" error={errors.mobile}>
          <input className={fieldClass()} value={form.mobile} onChange={(event) => set("mobile", event.target.value)} required inputMode="tel" autoComplete="tel" placeholder="10-digit mobile" />
        </Field>
        <Field label="Email address (optional)" error={errors.email}>
          <input className={fieldClass()} type="email" value={form.email} onChange={(event) => set("email", event.target.value)} autoComplete="email" />
        </Field>
        <Field label="Customer type" error={errors.customerType}>
          <select className={fieldClass()} value={form.customerType} onChange={(event) => set("customerType", event.target.value as typeof form.customerType)}>
            {customerTypes.map((type) => <option key={type}>{type}</option>)}
          </select>
        </Field>
        <Field label="Service required" error={errors.serviceSlug}>
          <select className={fieldClass()} value={form.serviceSlug} onChange={(event) => set("serviceSlug", event.target.value)}>
            <option value="general">Not sure yet</option>
            {services.map((service) => <option key={service.slug} value={service.slug}>{service.title}</option>)}
          </select>
        </Field>
        <Field label="Preferred contact method" error={errors.contactMethod}>
          <select className={fieldClass()} value={form.contactMethod} onChange={(event) => set("contactMethod", event.target.value as typeof form.contactMethod)}>
            {contactMethods.map((method) => <option key={method}>{method}</option>)}
          </select>
        </Field>
        <Field label="State" error={errors.state}>
          <select className={fieldClass()} value={form.state} onChange={(event) => set("state", event.target.value)}>
            <option value="">Select state</option>
            {INDIA_STATES.map((state) => <option key={state}>{state}</option>)}
          </select>
        </Field>
        <Field label="City" error={errors.city}>
          <input className={fieldClass()} value={form.city} onChange={(event) => set("city", event.target.value)} required autoComplete="address-level2" />
        </Field>
      </div>
      <Field label="Message" error={errors.message}>
        <textarea className={`${fieldClass()} h-32 py-2`} value={form.message} onChange={(event) => set("message", event.target.value)} required />
      </Field>
      <p className="text-sm text-muted">
        Do not include Aadhaar, PAN, bank details, UAN passwords, or OTPs. See the <a className="text-royal underline" href="/privacy">privacy note</a>.
      </p>
      <label className="flex items-start gap-3 text-sm">
        <input type="checkbox" className="mt-1 h-4 w-4" checked={form.consent} onChange={(event) => set("consent", event.target.checked)} />
        <span>I agree to be contacted about this enquiry and understand this does not create a client relationship by itself.</span>
      </label>
      {errors.consent ? <p className="text-sm text-danger">{errors.consent}</p> : null}
      <div className="absolute -left-[9999px]" aria-hidden="true">
        <input
          type="text"
          tabIndex={-1}
          aria-label="Leave this field empty"
          autoComplete="new-password"
          value={form.companyWebsite}
          onChange={(event) => set("companyWebsite", event.target.value)}
        />
      </div>
      {error ? <p role="alert" className="text-sm text-danger">{error}</p> : null}
      <button type="submit" disabled={pending} className="h-11 rounded-md bg-navy px-5 text-sm font-semibold text-on-navy disabled:opacity-60">
        {pending ? "Sending…" : "Submit enquiry"}
      </button>
    </form>
  );
}

function Field({ label, error, children }: { label: string; error?: string; children: ReactNode }) {
  return (
    <label className="grid gap-1 text-sm font-semibold text-ink">
      {label}
      {children}
      {error ? <span className="font-normal text-danger">{error}</span> : null}
    </label>
  );
}
