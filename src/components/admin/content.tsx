import { Link, useNavigate } from "@tanstack/react-router";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  changeRecoveryPin,
  createStaffUser,
  deleteFaq,
  deletePost,
  deleteService,
  deleteTestimonial,
  getAdminPost,
  getAdminService,
  getSettingsAdmin,
  listAdminFaqs,
  listAdminPosts,
  listAdminServices,
  listAudiences,
  listLegalAdmin,
  listTeam,
  listTestimonials,
  moveService,
  saveAudience,
  saveFaq,
  saveLegal,
  savePost,
  saveService,
  saveSettings,
  saveTestimonial,
  setStaffRole,
} from "@/lib/site/admin-api";
import { changeOwnPassword } from "@/lib/auth/client";
import { parseProcess, slugify } from "@/lib/site/format";
import { fieldClass } from "@/lib/site/ui";
import type { Settings } from "@/lib/site/types";
import { roles, type Role } from "@/lib/site/validation";
import { ICON_NAMES } from "@/components/site/icon";
import { Notice, Panel } from "./shell";

type Point = { title: string; body: string };
type Qa = { question: string; answer: string };

export function ServicesPanel() {
  const [rows, setRows] = useState<{ id: number; title: string; slug: string; published: boolean; featured: boolean }[]>([]);
  const [error, setError] = useState("");
  const load = useCallback(() => {
    void listAdminServices().then((value) => setRows(value as typeof rows)).catch((reason: Error) => setError(reason.message));
  }, []);
  useEffect(() => { load(); }, [load]);
  return (
    <Panel title="Services" action={<Link to="/admin/services/$serviceId" params={{ serviceId: "new" }} className="h-10 rounded-md bg-navy px-3 text-sm font-semibold leading-10 text-on-navy">New service</Link>}>
      <Notice error={error} />
      <ul className="divide-y divide-line rounded-xl border border-line bg-card">
        {rows.map((row) => (
          <li key={row.id} className="flex flex-wrap items-center justify-between gap-2 px-3 py-3 text-sm">
            <Link to="/admin/services/$serviceId" params={{ serviceId: String(row.id) }} className="font-semibold text-royal">{row.title}</Link>
            <span className="text-muted">{row.published ? "Published" : "Hidden"}{row.featured ? " · Featured" : ""}</span>
            <span className="flex gap-2">
              <button type="button" className="underline" onClick={() => void moveService({ data: { id: row.id, direction: "up" } }).then(load)}>Up</button>
              <button type="button" className="underline" onClick={() => void moveService({ data: { id: row.id, direction: "down" } }).then(load)}>Down</button>
              <button type="button" className="text-danger underline" onClick={() => { if (confirm("Delete this service?")) void deleteService({ data: row.id }).then(load); }}>Delete</button>
            </span>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

export function ServiceEditor({ serviceId }: { serviceId: string }) {
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [ready, setReady] = useState(serviceId === "new");
  const [form, setForm] = useState({
    id: 0, title: "", slug: "", icon: "Users", summary: "", body: "", eligibility: "",
    disclaimer: "This is independent consultancy guidance, not a guarantee of any official outcome.",
    seoTitle: "", seoDescription: "", published: true, featured: false,
    benefits: [{ title: "", body: "" }] as Point[],
    steps: [{ title: "", body: "" }] as Point[],
    faqs: [{ question: "", answer: "" }] as Qa[],
  });

  useEffect(() => {
    if (serviceId === "new") return;
    void getAdminService({ data: Number(serviceId) }).then((value) => {
      if (!value) { setError("Service not found."); return; }
      const service = value.service;
      setForm({
        id: Number(service.id),
        title: String(service.title),
        slug: String(service.slug),
        icon: String(service.icon),
        summary: String(service.summary),
        body: String(service.body),
        eligibility: String(service.eligibility),
        disclaimer: String(service.disclaimer),
        seoTitle: String(service.seo_title),
        seoDescription: String(service.seo_description),
        published: Boolean(service.published),
        featured: Boolean(service.featured),
        benefits: value.benefits.length ? value.benefits : [{ title: "", body: "" }],
        steps: value.steps.length ? value.steps : [{ title: "", body: "" }],
        faqs: value.faqs.length ? value.faqs : [{ question: "", answer: "" }],
      });
      setReady(true);
    });
  }, [serviceId]);

  if (!ready) return <p className="text-muted">Loading service…</p>;
  return (
    <Panel title={form.id ? "Edit service" : "New service"}>
      <Notice error={error} />
      <form
        className="grid max-w-3xl gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          void saveService({ data: form }).then((result) => {
            if (!result.ok) setError(result.error);
            else void navigate({ to: "/admin/services" });
          });
        }}
      >
        <label className="grid gap-1 text-sm font-semibold">Title<input className={fieldClass()} value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value, slug: form.slug || slugify(event.target.value) })} /></label>
        <label className="grid gap-1 text-sm font-semibold">Slug<input className={fieldClass()} value={form.slug} onChange={(event) => setForm({ ...form, slug: slugify(event.target.value) })} /></label>
        <label className="grid gap-1 text-sm font-semibold">Icon
          <select className={fieldClass()} value={form.icon} onChange={(event) => setForm({ ...form, icon: event.target.value })}>
            {ICON_NAMES.map((name) => <option key={name}>{name}</option>)}
          </select>
        </label>
        <label className="grid gap-1 text-sm font-semibold">Summary<textarea className={`${fieldClass()} h-20 py-2`} value={form.summary} onChange={(event) => setForm({ ...form, summary: event.target.value })} /></label>
        <label className="grid gap-1 text-sm font-semibold">Description<textarea className={`${fieldClass()} h-40 py-2`} value={form.body} onChange={(event) => setForm({ ...form, body: event.target.value })} /></label>
        <label className="grid gap-1 text-sm font-semibold">Who it is for<textarea className={`${fieldClass()} h-20 py-2`} value={form.eligibility} onChange={(event) => setForm({ ...form, eligibility: event.target.value })} /></label>
        <label className="grid gap-1 text-sm font-semibold">Disclaimer<textarea className={`${fieldClass()} h-20 py-2`} value={form.disclaimer} onChange={(event) => setForm({ ...form, disclaimer: event.target.value })} /></label>
        <label className="grid gap-1 text-sm font-semibold">SEO title<input className={fieldClass()} value={form.seoTitle} onChange={(event) => setForm({ ...form, seoTitle: event.target.value })} /></label>
        <label className="grid gap-1 text-sm font-semibold">SEO description<textarea className={`${fieldClass()} h-20 py-2`} value={form.seoDescription} onChange={(event) => setForm({ ...form, seoDescription: event.target.value })} /></label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.published} onChange={(event) => setForm({ ...form, published: event.target.checked })} /> Published</label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.featured} onChange={(event) => setForm({ ...form, featured: event.target.checked })} /> Show on the homepage strip</label>
        <Repeater title="Benefits" rows={form.benefits} onChange={(benefits) => setForm({ ...form, benefits })} />
        <Repeater title="Steps" rows={form.steps} onChange={(steps) => setForm({ ...form, steps })} />
        <FaqRepeater rows={form.faqs} onChange={(faqs) => setForm({ ...form, faqs })} />
        <button className="h-11 rounded-md bg-navy text-sm font-semibold text-on-navy" type="submit">Save service</button>
      </form>
    </Panel>
  );
}

function Repeater({ title, rows, onChange }: { title: string; rows: Point[]; onChange: (rows: Point[]) => void }) {
  return (
    <fieldset className="grid gap-2">
      <legend className="text-sm font-semibold">{title}</legend>
      {rows.map((row, index) => (
        <div key={index} className="grid gap-2 rounded-lg border border-line p-3">
          <input className={fieldClass()} placeholder="Title" value={row.title} onChange={(event) => onChange(rows.map((item, i) => i === index ? { ...item, title: event.target.value } : item))} />
          <textarea className={`${fieldClass()} h-16 py-2`} placeholder="Detail" value={row.body} onChange={(event) => onChange(rows.map((item, i) => i === index ? { ...item, body: event.target.value } : item))} />
        </div>
      ))}
      <button type="button" className="text-left text-sm text-royal" onClick={() => onChange([...rows, { title: "", body: "" }])}>Add {title.toLowerCase()}</button>
    </fieldset>
  );
}

function FaqRepeater({ rows, onChange }: { rows: Qa[]; onChange: (rows: Qa[]) => void }) {
  return (
    <fieldset className="grid gap-2">
      <legend className="text-sm font-semibold">Service FAQs</legend>
      {rows.map((row, index) => (
        <div key={index} className="grid gap-2 rounded-lg border border-line p-3">
          <input className={fieldClass()} placeholder="Question" value={row.question} onChange={(event) => onChange(rows.map((item, i) => i === index ? { ...item, question: event.target.value } : item))} />
          <textarea className={`${fieldClass()} h-16 py-2`} placeholder="Answer" value={row.answer} onChange={(event) => onChange(rows.map((item, i) => i === index ? { ...item, answer: event.target.value } : item))} />
        </div>
      ))}
      <button type="button" className="text-left text-sm text-royal" onClick={() => onChange([...rows, { question: "", answer: "" }])}>Add FAQ</button>
    </fieldset>
  );
}

export function PostsPanel() {
  const [rows, setRows] = useState<{ id: number; title: string; status: string; category: string }[]>([]);
  useEffect(() => { void listAdminPosts().then((value) => setRows(value as typeof rows)); }, []);
  return (
    <Panel title="Articles" action={<Link to="/admin/blog/$postId" params={{ postId: "new" }} className="h-10 rounded-md bg-navy px-3 text-sm font-semibold leading-10 text-on-navy">New article</Link>}>
      <ul className="divide-y divide-line rounded-xl border border-line bg-card">
        {rows.map((row) => (
          <li key={row.id} className="flex items-center justify-between gap-3 px-3 py-3 text-sm">
            <Link to="/admin/blog/$postId" params={{ postId: String(row.id) }} className="font-semibold text-royal">{row.title}</Link>
            <span className="text-muted">{row.status} · {row.category}</span>
            <button type="button" className="text-danger underline" onClick={() => { if (confirm("Delete this article?")) void deletePost({ data: row.id }).then(() => setRows(rows.filter((item) => item.id !== row.id))); }}>Delete</button>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

export function PostEditor({ postId }: { postId: string }) {
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [ready, setReady] = useState(postId === "new");
  const [form, setForm] = useState({
    id: 0, title: "", slug: "", excerpt: "", body: "", category: "EPF", tags: "", status: "draft", seoTitle: "", seoDescription: "",
  });
  useEffect(() => {
    if (postId === "new") return;
    void getAdminPost({ data: Number(postId) }).then((row) => {
      if (!row) { setError("Article not found."); return; }
      setForm({
        id: Number(row.id), title: String(row.title), slug: String(row.slug), excerpt: String(row.excerpt),
        body: String(row.body), category: String(row.category), tags: String(row.tags), status: String(row.status),
        seoTitle: String(row.seo_title), seoDescription: String(row.seo_description),
      });
      setReady(true);
    });
  }, [postId]);
  if (!ready) return <p className="text-muted">Loading article…</p>;
  return (
    <Panel title={form.id ? "Edit article" : "New article"}>
      <Notice error={error} />
      <form className="grid max-w-3xl gap-3" onSubmit={(event) => {
        event.preventDefault();
        void savePost({ data: form }).then((result) => {
          if (!result.ok) setError(result.error);
          else void navigate({ to: "/admin/blog" });
        });
      }}>
        <label className="grid gap-1 text-sm font-semibold">Title<input className={fieldClass()} value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} /></label>
        <label className="grid gap-1 text-sm font-semibold">Slug<input className={fieldClass()} value={form.slug} onChange={(event) => setForm({ ...form, slug: slugify(event.target.value) })} /></label>
        <label className="grid gap-1 text-sm font-semibold">Excerpt<textarea className={`${fieldClass()} h-20 py-2`} value={form.excerpt} onChange={(event) => setForm({ ...form, excerpt: event.target.value })} /></label>
        <label className="grid gap-1 text-sm font-semibold">Body<textarea className={`${fieldClass()} h-64 py-2`} value={form.body} onChange={(event) => setForm({ ...form, body: event.target.value })} /></label>
        <p className="text-xs text-muted">Separate paragraphs with a blank line. Start a line with ## for a heading.</p>
        <label className="grid gap-1 text-sm font-semibold">Category<input className={fieldClass()} value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })} /></label>
        <label className="grid gap-1 text-sm font-semibold">Tags<input className={fieldClass()} value={form.tags} onChange={(event) => setForm({ ...form, tags: event.target.value })} placeholder="Comma separated" /></label>
        <label className="grid gap-1 text-sm font-semibold">Status
          <select className={fieldClass()} value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })}>
            <option value="draft">Draft</option>
            <option value="published">Published</option>
          </select>
        </label>
        <label className="grid gap-1 text-sm font-semibold">SEO title<input className={fieldClass()} value={form.seoTitle} onChange={(event) => setForm({ ...form, seoTitle: event.target.value })} /></label>
        <label className="grid gap-1 text-sm font-semibold">SEO description<textarea className={`${fieldClass()} h-20 py-2`} value={form.seoDescription} onChange={(event) => setForm({ ...form, seoDescription: event.target.value })} /></label>
        <button className="h-11 rounded-md bg-navy text-sm font-semibold text-on-navy" type="submit">Save article</button>
      </form>
    </Panel>
  );
}

export function FaqsPanel() {
  const [rows, setRows] = useState<{ id: number; category: string; question: string; answer: string; sort: number; published: boolean }[]>([]);
  const [form, setForm] = useState({ id: 0, category: "", question: "", answer: "", sort: 10, published: true });
  const [error, setError] = useState("");
  const load = useCallback(() => {
    void listAdminFaqs().then((value) => setRows(value as typeof rows));
  }, []);
  useEffect(() => { load(); }, [load]);
  return (
    <Panel title="FAQs">
      <Notice error={error} />
      <form className="grid max-w-2xl gap-2" onSubmit={(event) => {
        event.preventDefault();
        void saveFaq({ data: form }).then((result) => {
          if (!result.ok) setError(result.error);
          else { setForm({ id: 0, category: "", question: "", answer: "", sort: 10, published: true }); load(); }
        });
      }}>
        <input className={fieldClass()} placeholder="Category" value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })} />
        <input className={fieldClass()} placeholder="Question" value={form.question} onChange={(event) => setForm({ ...form, question: event.target.value })} />
        <textarea className={`${fieldClass()} h-24 py-2`} placeholder="Answer" value={form.answer} onChange={(event) => setForm({ ...form, answer: event.target.value })} />
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.published} onChange={(event) => setForm({ ...form, published: event.target.checked })} /> Published</label>
        <button className="h-11 rounded-md bg-navy text-sm font-semibold text-on-navy" type="submit">{form.id ? "Update FAQ" : "Add FAQ"}</button>
      </form>
      <ul className="mt-6 divide-y divide-line rounded-xl border border-line bg-card">
        {rows.map((row) => (
          <li key={row.id} className="flex items-start justify-between gap-3 px-3 py-3 text-sm">
            <button type="button" className="text-left" onClick={() => setForm(row)}>
              <span className="text-xs text-royal">{row.category}</span>
              <span className="mt-1 block font-semibold">{row.question}</span>
            </button>
            <button type="button" className="text-danger underline" onClick={() => void deleteFaq({ data: row.id }).then(load)}>Delete</button>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

export function TestimonialsPanel() {
  const [rows, setRows] = useState<{ id: number; name: string; role: string; quote: string; status: string; published: boolean }[]>([]);
  const [form, setForm] = useState({ id: 0, name: "", role: "", quote: "", status: "approved", published: true });
  const [error, setError] = useState("");
  const load = useCallback(() => {
    void listTestimonials().then((value) => setRows(value as typeof rows));
  }, []);
  useEffect(() => { load(); }, [load]);
  return (
    <Panel title="Testimonials">
      <p className="mb-4 max-w-2xl text-sm text-muted">Only approved and published quotes appear on the site. Do not invent reviews. Leave this empty until a real client agrees to be quoted.</p>
      <Notice error={error} />
      <form className="grid max-w-2xl gap-2" onSubmit={(event) => {
        event.preventDefault();
        void saveTestimonial({ data: form }).then((result) => {
          if (!result.ok) setError(result.error);
          else { setForm({ id: 0, name: "", role: "", quote: "", status: "approved", published: true }); load(); }
        });
      }}>
        <input className={fieldClass()} placeholder="Name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
        <input className={fieldClass()} placeholder="Role, for example Employee" value={form.role} onChange={(event) => setForm({ ...form, role: event.target.value })} />
        <textarea className={`${fieldClass()} h-24 py-2`} placeholder="Quote they agreed to" value={form.quote} onChange={(event) => setForm({ ...form, quote: event.target.value })} />
        <select className={fieldClass()} value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })}>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.published} onChange={(event) => setForm({ ...form, published: event.target.checked })} /> Published</label>
        <button className="h-11 rounded-md bg-navy text-sm font-semibold text-on-navy" type="submit">Save testimonial</button>
      </form>
      <ul className="mt-6 space-y-3">
        {rows.length === 0 ? <li className="text-sm text-muted">No testimonials yet.</li> : null}
        {rows.map((row) => (
          <li key={row.id} className="rounded-xl border border-line bg-card p-3 text-sm">
            <p>“{row.quote}”</p>
            <p className="mt-1 font-semibold">{row.name} · {row.role}</p>
            <p className="text-muted">{row.status}{row.published ? " · published" : ""}</p>
            <button type="button" className="mt-2 text-royal underline" onClick={() => setForm(row)}>Edit</button>
            <button type="button" className="ml-3 text-danger underline" onClick={() => void deleteTestimonial({ data: row.id }).then(load)}>Delete</button>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

export function SettingsPanel() {
  const [form, setForm] = useState<Settings | null>(null);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [uploadError, setUploadError] = useState("");
  useEffect(() => { void getSettingsAdmin().then(setForm); }, []);
  if (!form) return <p className="text-muted">Loading settings…</p>;
  const steps = parseProcess(form.processJson);
  function set<K extends keyof Settings>(key: K, value: Settings[K]) {
    setForm({ ...form!, [key]: value });
    setSaved(false);
  }
  return (
    <Panel title="Website settings">
      <p className="mb-4 max-w-2xl text-sm text-muted">Leave phone, WhatsApp, email, and address blank until they are verified. The public site hides empty contact details.</p>
      <Notice error={error} />
      {saved ? <p className="mb-3 text-sm text-ok">Saved.</p> : null}
      <form className="grid max-w-3xl gap-3" onSubmit={(event) => {
        event.preventDefault();
        void saveSettings({ data: form }).then((result) => {
          if (!result.ok) setError(result.error);
          else { setError(""); setSaved(true); }
        });
      }}>
        <Field label="Brand name" value={form.brandName} onChange={(value) => set("brandName", value)} />
        <Field label="Tagline" value={form.tagline} onChange={(value) => set("tagline", value)} />
        <Field label="Top bar label" value={form.topbarLabel} onChange={(value) => set("topbarLabel", value)} />
        <Field label="Hero kicker" value={form.heroKicker} onChange={(value) => set("heroKicker", value)} />
        <Field label="Hero heading" value={form.heroHeading} onChange={(value) => set("heroHeading", value)} />
        <Area label="Hero description" value={form.heroSub} onChange={(value) => set("heroSub", value)} />
        <Field label="Primary button" value={form.ctaPrimary} onChange={(value) => set("ctaPrimary", value)} />
        <Field label="Secondary button" value={form.ctaSecondary} onChange={(value) => set("ctaSecondary", value)} />
        <Field label="Banner title" value={form.bannerTitle} onChange={(value) => set("bannerTitle", value)} />
        <Area label="Banner text" value={form.bannerBody} onChange={(value) => set("bannerBody", value)} />
        <fieldset className="grid gap-3 rounded-2xl border border-line bg-paper p-4 sm:p-5">
          <legend className="px-2 font-display text-lg font-semibold text-navy">Founder profile</legend>
          <p className="text-sm text-muted">These details appear publicly on the About page. Upload a professional portrait or use an HTTPS image URL.</p>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Founder name" value={form.founderName} onChange={(value) => set("founderName", value)} />
            <Field label="Founder role" value={form.founderRole} onChange={(value) => set("founderRole", value)} />
          </div>
          <Area label="Founder biography" value={form.founderBio} onChange={(value) => set("founderBio", value)} />
          <label className="grid gap-1 text-sm font-semibold">
            Upload professional portrait
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="block w-full rounded-lg border border-line bg-card px-3 py-2 text-sm file:mr-3 file:rounded-md file:border-0 file:bg-navy file:px-3 file:py-2 file:text-sm file:font-semibold file:text-on-navy"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (!file) return;
                setUploadError("");
                if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
                  setUploadError("Choose a JPG, PNG, or WebP image.");
                  event.target.value = "";
                  return;
                }
                if (file.size > 3 * 1024 * 1024) {
                  setUploadError("The portrait must be smaller than 3 MB.");
                  event.target.value = "";
                  return;
                }
                const reader = new FileReader();
                reader.onload = () => {
                  if (typeof reader.result === "string") set("founderPhoto", reader.result);
                };
                reader.onerror = () => setUploadError("Could not read this image. Try another file.");
                reader.readAsDataURL(file);
              }}
            />
          </label>
          {uploadError ? <p className="text-sm text-danger">{uploadError}</p> : null}
          <Field label="Or portrait image URL (HTTPS)" value={form.founderPhoto.startsWith("data:image/") ? "" : form.founderPhoto} onChange={(value) => set("founderPhoto", value)} />
          {form.founderPhoto.trim() ? (
            <div className="flex items-center gap-3 rounded-xl border border-line bg-card p-3">
              <img
                src={form.founderPhoto}
                alt="Founder portrait preview"
                className="h-20 w-20 shrink-0 rounded-full border border-line object-cover"
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
              />
              <div className="min-w-0 flex-1">
                <p className="text-sm text-muted">Portrait preview. A clear, square-cropped professional photo works best.</p>
                <button type="button" className="mt-2 text-sm text-danger underline" onClick={() => set("founderPhoto", "")}>
                  Remove portrait
                </button>
              </div>
            </div>
          ) : (
            <p className="text-xs text-muted">Optional. If left blank, the About page shows the founder’s initials instead.</p>
          )}
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Founder LinkedIn URL (HTTPS)" value={form.founderLinkedin} onChange={(value) => set("founderLinkedin", value)} />
            <Field label="Founder Facebook URL (HTTPS)" value={form.founderFacebook} onChange={(value) => set("founderFacebook", value)} />
            <Field label="Founder YouTube URL (HTTPS)" value={form.founderYoutube} onChange={(value) => set("founderYoutube", value)} />
            <Field label="Founder Instagram URL (HTTPS)" value={form.founderInstagram} onChange={(value) => set("founderInstagram", value)} />
          </div>
        </fieldset>
        <Field label="About heading" value={form.aboutHeading} onChange={(value) => set("aboutHeading", value)} />
        <Area label="About" value={form.aboutBody} onChange={(value) => set("aboutBody", value)} />
        <Area label="Mission" value={form.mission} onChange={(value) => set("mission", value)} />
        <Area label="Vision" value={form.vision} onChange={(value) => set("vision", value)} />
        <Area label="Values, one per line" value={form.valuesText} onChange={(value) => set("valuesText", value)} />
        <Area label="Approach" value={form.approach} onChange={(value) => set("approach", value)} />
        <Area label="Why connect" value={form.whyConnect} onChange={(value) => set("whyConnect", value)} />
        <Area label="Why points, one per line" value={form.whyPoints} onChange={(value) => set("whyPoints", value)} />
        <fieldset className="grid gap-2">
          <legend className="text-sm font-semibold">Working process</legend>
          {steps.map((step, index) => (
            <div key={index} className="grid gap-2">
              <input className={fieldClass()} value={step.title} onChange={(event) => {
                const next = steps.map((item, i) => i === index ? { ...item, title: event.target.value } : item);
                set("processJson", JSON.stringify(next));
              }} />
              <input className={fieldClass()} value={step.body} onChange={(event) => {
                const next = steps.map((item, i) => i === index ? { ...item, body: event.target.value } : item);
                set("processJson", JSON.stringify(next));
              }} />
            </div>
          ))}
        </fieldset>
        <Field label="Phone" value={form.phone} onChange={(value) => set("phone", value)} />
        <Field label="WhatsApp digits" value={form.whatsapp} onChange={(value) => set("whatsapp", value)} />
        <Area label="WhatsApp message" value={form.whatsappMessage} onChange={(value) => set("whatsappMessage", value)} />
        <Field label="Email" value={form.email} onChange={(value) => set("email", value)} />
        <Area label="Office address" value={form.address} onChange={(value) => set("address", value)} />
        <Field label="Map search, only if the address is verified" value={form.mapQuery} onChange={(value) => set("mapQuery", value)} />
        <Field label="Business hours" value={form.hours} onChange={(value) => set("hours", value)} />
        <Field label="Facebook URL" value={form.facebook} onChange={(value) => set("facebook", value)} />
        <Field label="LinkedIn URL" value={form.linkedin} onChange={(value) => set("linkedin", value)} />
        <Field label="YouTube URL" value={form.youtube} onChange={(value) => set("youtube", value)} />
        <Field label="Instagram URL" value={form.instagram} onChange={(value) => set("instagram", value)} />
        <Area label="Footer text" value={form.footerBlurb} onChange={(value) => set("footerBlurb", value)} />
        <Field label="Default SEO title" value={form.seoTitle} onChange={(value) => set("seoTitle", value)} />
        <Area label="Default SEO description" value={form.seoDescription} onChange={(value) => set("seoDescription", value)} />
        <Field label="Public site URL" value={form.publicUrl} onChange={(value) => set("publicUrl", value)} />
        <Field label="Google Analytics ID" value={form.gaId} onChange={(value) => set("gaId", value)} />
        <Field label="Search Console verification" value={form.gscVerification} onChange={(value) => set("gscVerification", value)} />
        <button className="h-11 rounded-md bg-navy text-sm font-semibold text-on-navy" type="submit">Save settings</button>
      </form>
    </Panel>
  );
}

function Field({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return <label className="grid gap-1 text-sm font-semibold">{label}<input className={fieldClass()} value={value} onChange={(event) => onChange(event.target.value)} /></label>;
}
function Area({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return <label className="grid gap-1 text-sm font-semibold">{label}<textarea className={`${fieldClass()} h-24 py-2`} value={value} onChange={(event) => onChange(event.target.value)} /></label>;
}

export function PasswordPanel() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSaved(false);
    if (newPassword !== confirmPassword) {
      setError("The new passwords do not match.");
      return;
    }
    setBusy(true);
    void changeOwnPassword(currentPassword, newPassword).then(({ error: changeError }) => {
      if (changeError) {
        setError(changeError.message ?? "Could not change the password.");
        return;
      }
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setSaved(true);
    }).catch((reason: Error) => setError(reason.message))
      .finally(() => setBusy(false));
  }

  return (
    <Panel title="Account security">
      <p className="mb-4 max-w-2xl text-sm text-muted">Change your own staff password. Use at least 12 characters; other signed-in sessions will be revoked.</p>
      <Notice error={error} />
      {saved ? <p role="status" className="mb-3 text-sm text-ok">Password updated.</p> : null}
      <form className="grid max-w-xl gap-3" onSubmit={submit}>
        <label className="grid gap-1 text-sm font-semibold">
          Current password
          <input className={fieldClass()} type="password" autoComplete="current-password" minLength={12} required value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} />
        </label>
        <label className="grid gap-1 text-sm font-semibold">
          New password
          <input className={fieldClass()} type="password" autoComplete="new-password" minLength={12} maxLength={128} required value={newPassword} onChange={(event) => setNewPassword(event.target.value)} />
        </label>
        <label className="grid gap-1 text-sm font-semibold">
          Confirm new password
          <input className={fieldClass()} type="password" autoComplete="new-password" minLength={12} maxLength={128} required value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} />
        </label>
        <button disabled={busy} className="h-11 rounded-md bg-navy text-sm font-semibold text-on-navy disabled:opacity-60" type="submit">
          {busy ? "Updating…" : "Change password"}
        </button>
      </form>
    </Panel>
  );
}

export function AudiencesPanel() {
  const [rows, setRows] = useState<{ slug: string; title: string; summary: string; body: string; points: string }[]>([]);
  const [error, setError] = useState("");
  useEffect(() => { void listAudiences().then((value) => setRows(value as typeof rows)); }, []);
  return (
    <Panel title="Who we serve">
      <Notice error={error} />
      <div className="grid gap-6">
        {rows.map((row, index) => (
          <form key={row.slug} className="grid max-w-3xl gap-2 rounded-xl border border-line bg-card p-4" onSubmit={(event) => {
            event.preventDefault();
            void saveAudience({ data: row }).then((result) => setError(result.ok ? "" : result.error));
          }}>
            <h2 className="font-semibold">{row.title}</h2>
            <input className={fieldClass()} value={row.title} onChange={(event) => setRows(rows.map((item, i) => i === index ? { ...item, title: event.target.value } : item))} />
            <textarea className={`${fieldClass()} h-16 py-2`} value={row.summary} onChange={(event) => setRows(rows.map((item, i) => i === index ? { ...item, summary: event.target.value } : item))} />
            <textarea className={`${fieldClass()} h-28 py-2`} value={row.body} onChange={(event) => setRows(rows.map((item, i) => i === index ? { ...item, body: event.target.value } : item))} />
            <textarea className={`${fieldClass()} h-24 py-2`} value={row.points} onChange={(event) => setRows(rows.map((item, i) => i === index ? { ...item, points: event.target.value } : item))} />
            <button className="h-10 rounded-md bg-navy text-sm font-semibold text-on-navy" type="submit">Save</button>
          </form>
        ))}
      </div>
    </Panel>
  );
}

export function LegalPanel() {
  const [rows, setRows] = useState<{ slug: string; title: string; body: string; needs_review: boolean }[]>([]);
  const [slug, setSlug] = useState("privacy");
  const [error, setError] = useState("");
  useEffect(() => {
    void listLegalAdmin().then((value) => {
      const list = value as typeof rows;
      setRows(list);
      if (list[0]) setSlug(list[0].slug);
    });
  }, []);
  const current = rows.find((row) => row.slug === slug);
  if (!current) return <p className="text-muted">Loading legal pages…</p>;
  return (
    <Panel title="Legal pages">
      <Notice error={error} />
      <div className="mb-3 flex flex-wrap gap-2">
        {rows.map((row) => (
          <button key={row.slug} type="button" className="rounded-full border border-line px-3 py-1 text-sm" onClick={() => setSlug(row.slug)}>{row.title}</button>
        ))}
      </div>
      <form className="grid max-w-3xl gap-2" onSubmit={(event) => {
        event.preventDefault();
        void saveLegal({ data: { slug: current.slug, title: current.title, body: current.body, needsReview: current.needs_review } })
          .then((result) => setError(result.ok ? "" : "Could not save."));
      }}>
        <input className={fieldClass()} value={current.title} onChange={(event) => setRows(rows.map((row) => row.slug === slug ? { ...row, title: event.target.value } : row))} />
        <textarea className={`${fieldClass()} h-80 py-2`} value={current.body} onChange={(event) => setRows(rows.map((row) => row.slug === slug ? { ...row, body: event.target.value } : row))} />
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={current.needs_review} onChange={(event) => setRows(rows.map((row) => row.slug === slug ? { ...row, needs_review: event.target.checked } : row))} /> Still needs legal review</label>
        <button className="h-11 rounded-md bg-navy text-sm font-semibold text-on-navy" type="submit">Save page</button>
      </form>
    </Panel>
  );
}

export function TeamPanel() {
  const [rows, setRows] = useState<{
    id: string;
    name: string;
    email: string;
    role: Role | null;
    active: boolean | null;
    request_status: "pending" | "verified" | "rejected" | null;
  }[]>([]);
  const [error, setError] = useState("");
  const [created, setCreated] = useState("");
  const [busy, setBusy] = useState(false);
  const [newStaff, setNewStaff] = useState({
    name: "",
    email: "",
    password: "",
    role: "content_manager" as Role,
  });
  const load = useCallback(() => {
    void listTeam().then((value) => setRows(value as typeof rows)).catch((reason: Error) => setError(reason.message));
  }, []);
  useEffect(() => { load(); }, [load]);

  function createAccount(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setCreated("");
    setBusy(true);
    void createStaffUser({ data: newStaff }).then((result) => {
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setCreated("Staff account created. Share the temporary password securely and ask them to change it after signing in.");
      setNewStaff({ name: "", email: "", password: "", role: "content_manager" });
      load();
    }).catch((reason: Error) => setError(reason.message))
      .finally(() => setBusy(false));
  }

  return (
    <>
      <Panel title="Team">
        <p className="mb-4 max-w-2xl text-sm text-muted">Create staff accounts, assign or change roles, and pause access. Access requests must be verified before a role is assigned.</p>
        <Notice error={error} />
        {created ? <p role="status" className="mb-4 text-sm text-ok">{created}</p> : null}
        <form className="mb-6 grid max-w-3xl gap-3 rounded-xl border border-line bg-paper p-4 sm:grid-cols-2" onSubmit={createAccount}>
          <h2 className="font-display text-lg font-semibold text-navy sm:col-span-2">Create staff account</h2>
          <label className="grid gap-1 text-sm font-semibold">
            Full name
            <input className={fieldClass()} autoComplete="name" required minLength={2} maxLength={120} value={newStaff.name} onChange={(event) => setNewStaff({ ...newStaff, name: event.target.value })} />
          </label>
          <label className="grid gap-1 text-sm font-semibold">
            Email
            <input className={fieldClass()} type="email" autoComplete="email" required value={newStaff.email} onChange={(event) => setNewStaff({ ...newStaff, email: event.target.value })} />
          </label>
          <label className="grid gap-1 text-sm font-semibold">
            Initial password (12+ characters)
            <input className={fieldClass()} type="password" autoComplete="new-password" required minLength={12} maxLength={128} value={newStaff.password} onChange={(event) => setNewStaff({ ...newStaff, password: event.target.value })} />
          </label>
          <label className="grid gap-1 text-sm font-semibold">
            Dashboard role
            <select className={fieldClass()} value={newStaff.role} onChange={(event) => setNewStaff({ ...newStaff, role: event.target.value as Role })}>
              {roles.map((role) => <option key={role} value={role}>{role.replace(/_/g, " ")}</option>)}
            </select>
          </label>
          <button disabled={busy} className="h-11 rounded-md bg-navy text-sm font-semibold text-on-navy disabled:opacity-60 sm:col-span-2" type="submit">
            {busy ? "Creating…" : "Create account"}
          </button>
        </form>
        <ul className="divide-y divide-line rounded-xl border border-line bg-card">
          {rows.map((row) => (
            <li key={row.id} className="grid gap-2 px-3 py-3 text-sm sm:grid-cols-[1fr_auto_auto] sm:items-center">
              <span>
                <strong>{row.name}</strong>
                <span className="block text-muted">{row.email}</span>
                <span className="block text-xs text-muted">
                  {row.role
                    ? `${row.role.replace(/_/g, " ")}${row.active === false ? " · paused" : ""}`
                    : row.request_status === "pending"
                      ? "Access request · pending review"
                      : row.request_status === "verified"
                        ? "Identity verified · role not assigned"
                        : row.request_status === "rejected"
                          ? "Previous request declined"
                          : "No dashboard role"}
                </span>
              </span>
              <select
                className={fieldClass()}
                value={row.role ?? ""}
                onChange={(event) => {
                  const role = event.target.value;
                  void setStaffRole({ data: { userId: row.id, role, active: row.active !== false } }).then((result) => {
                    if (!result.ok) setError(result.error);
                    else load();
                  });
                }}
              >
                {!row.role ? <option value="" disabled>No role assigned</option> : null}
                {roles.map((role) => <option key={role} value={role}>{role.replace(/_/g, " ")}</option>)}
              </select>
              <button
                type="button"
                disabled={!row.role && row.request_status !== "verified"}
                className="underline"
                onClick={() => void setStaffRole({
                  data: {
                    userId: row.id,
                    role: row.role ?? "admin",
                    active: row.role ? row.active === false : true,
                  },
                }).then((result) => {
                  if (!result.ok) setError(result.error);
                  else load();
                })}
              >
                {row.role
                  ? row.active === false ? "Activate" : "Deactivate"
                  : "Grant verified role"}
              </button>
            </li>
          ))}
        </ul>
      </Panel>
      <RecoveryPinPanel />
    </>
  );
}

function RecoveryPinPanel() {
  const [pin, setPin] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSaved(false);
    if (!/^\d{6}$/.test(pin)) {
      setError("Enter exactly six digits.");
      return;
    }
    if (pin !== confirmation) {
      setError("The PIN entries do not match.");
      return;
    }
    setBusy(true);
    void changeRecoveryPin({ data: { pin } }).then((result) => {
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setPin("");
      setConfirmation("");
      setSaved(true);
    }).catch((reason: Error) => setError(reason.message))
      .finally(() => setBusy(false));
  }

  return (
    <Panel title="Password recovery PIN">
      <p className="mb-4 max-w-2xl text-sm text-muted">Set or rotate the six-digit PIN used for staff password recovery. It is stored as a one-way hash; never share it in public channels.</p>
      <Notice error={error} />
      {saved ? <p role="status" className="mb-3 text-sm text-ok">Recovery PIN updated.</p> : null}
      <form className="grid max-w-xl gap-3" onSubmit={submit}>
        <label className="grid gap-1 text-sm font-semibold">
          New six-digit PIN
          <input className={fieldClass()} type="password" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} autoComplete="new-password" required value={pin} onChange={(event) => setPin(event.target.value.replace(/\D/g, "").slice(0, 6))} />
        </label>
        <label className="grid gap-1 text-sm font-semibold">
          Confirm PIN
          <input className={fieldClass()} type="password" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} autoComplete="new-password" required value={confirmation} onChange={(event) => setConfirmation(event.target.value.replace(/\D/g, "").slice(0, 6))} />
        </label>
        <button disabled={busy} className="h-11 rounded-md bg-navy text-sm font-semibold text-on-navy disabled:opacity-60" type="submit">
          {busy ? "Saving…" : "Save recovery PIN"}
        </button>
      </form>
    </Panel>
  );
}
