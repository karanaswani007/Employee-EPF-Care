import { createServerFn } from "@tanstack/react-start";
import {
  containsSensitive,
  makeReference,
  normalizeMobile,
  readingTime,
} from "./format";
import { mapSettings } from "./map";
import type {
  Audience,
  EnquiryResult,
  FaqItem,
  NavData,
  PostCard,
  ServiceCard,
  ServiceDetail,
  Testimonial,
} from "./types";
import { enquirySchema, fieldErrors } from "./validation";

async function ready() {
  const { ensureSeed } = await import("./seed.server");
  await ensureSeed();
  const { getSql } = await import("@/lib/db");
  return getSql();
}

export const getNav = createServerFn({ method: "GET" }).handler(async (): Promise<NavData> => {
  const sql = await ready();
  const [settings] = await sql<Record<string, unknown>>`select * from site_settings where id = 1`;
  if (!settings) throw new Error("Site settings are not available.");
  const services = await sql<{ slug: string; title: string; icon: string }>`
    select slug, title, icon from services where published = true order by sort, id
  `;
  const audiences = await sql<{ slug: string; title: string }>`
    select slug, title from audiences order by sort
  `;
  return { settings: mapSettings(settings), services, audiences };
});

export const getHome = createServerFn({ method: "GET" }).handler(async () => {
  const sql = await ready();
  const featured = await sql<ServiceCard>`
    select slug, title, icon, summary from services
    where published = true and featured = true
    order by sort, id
  `;
  const posts = await sql<{
    slug: string;
    title: string;
    excerpt: string;
    category: string;
    body: string;
    published_label: string;
  }>`
    select slug, title, excerpt, category, body,
      to_char(published_at, 'DD Mon YYYY') as published_label
    from blog_posts
    where status = 'published'
    order by published_at desc nulls last, id desc
    limit 3
  `;
  const faqs = await sql<FaqItem>`
    select id, category, question, answer from faqs
    where published = true
    order by sort, id
    limit 4
  `;
  const testimonials = await sql<Testimonial>`
    select id, name, role, quote from testimonials
    where status = 'approved' and published = true
    order by id desc
    limit 8
  `;
  return {
    featured,
    posts: posts.map((post) => ({
      slug: post.slug,
      title: post.title,
      excerpt: post.excerpt,
      category: post.category,
      publishedLabel: post.published_label,
      readingMinutes: readingTime(post.body),
    })) satisfies PostCard[],
    faqs,
    testimonials,
  };
});

export const getServices = createServerFn({ method: "GET" }).handler(async () => {
  const sql = await ready();
  return sql<ServiceCard>`
    select slug, title, icon, summary from services
    where published = true
    order by sort, id
  `;
});

export const getService = createServerFn({ method: "GET" })
  .validator((slug: string) => slug.trim().slice(0, 80))
  .handler(async ({ data: slug }) => {
    const sql = await ready();
    const [row] = await sql<Record<string, unknown>>`
      select id, slug, title, icon, summary, body, eligibility, disclaimer, seo_title, seo_description
      from services where slug = ${slug} and published = true
    `;
    if (!row) return null;
    const id = Number(row.id);
    const benefits = await sql<{ title: string; body: string }>`
      select title, body from service_points
      where service_id = ${id} and kind = 'benefit' order by sort, id
    `;
    const steps = await sql<{ title: string; body: string }>`
      select title, body from service_points
      where service_id = ${id} and kind = 'step' order by sort, id
    `;
    const faqs = await sql<{ question: string; answer: string }>`
      select question, answer from service_faqs where service_id = ${id} order by sort, id
    `;
    const related = await sql<ServiceCard>`
      select slug, title, icon, summary from services
      where published = true and slug <> ${slug}
      order by sort, id
      limit 3
    `;
    return {
      id,
      slug: String(row.slug),
      title: String(row.title),
      icon: String(row.icon),
      summary: String(row.summary),
      body: String(row.body),
      eligibility: String(row.eligibility),
      disclaimer: String(row.disclaimer),
      seoTitle: String(row.seo_title),
      seoDescription: String(row.seo_description),
      benefits,
      steps,
      faqs,
      related,
    } as ServiceDetail & { related: ServiceCard[] };
  });

export const getAudiences = createServerFn({ method: "GET" }).handler(async () => {
  const sql = await ready();
  return sql<Audience>`select slug, title, summary, body, points from audiences order by sort`;
});

export const getFaqs = createServerFn({ method: "GET" }).handler(async () => {
  const sql = await ready();
  return sql<FaqItem>`
    select id, category, question, answer from faqs
    where published = true order by sort, id
  `;
});

export const getLegal = createServerFn({ method: "GET" })
  .validator((slug: string) => slug.trim().slice(0, 40))
  .handler(async ({ data: slug }) => {
    const sql = await ready();
    const [row] = await sql<{
      slug: string;
      title: string;
      body: string;
      needs_review: boolean;
    }>`
      select slug, title, body, needs_review from legal_pages where slug = ${slug}
    `;
    return row ?? null;
  });

const blogQuery = (input: unknown) => {
  const raw = (input ?? {}) as { q?: unknown; category?: unknown };
  return {
    q: typeof raw.q === "string" ? raw.q.trim().slice(0, 80) : "",
    category: typeof raw.category === "string" ? raw.category.trim().slice(0, 40) : "",
  };
};

export const getBlogList = createServerFn({ method: "GET" })
  .validator(blogQuery)
  .handler(async ({ data }) => {
    const sql = await ready();
    const like = `%${data.q.replace(/[%_\\]/g, "\\$&")}%`;
    const posts = await sql<{
      slug: string;
      title: string;
      excerpt: string;
      category: string;
      body: string;
      published_label: string;
    }>`
      select slug, title, excerpt, category, body,
        to_char(coalesce(published_at, created_at), 'DD Mon YYYY') as published_label
      from blog_posts
      where status = 'published'
        and (${data.q} = '' or title ilike ${like} escape '\\' or excerpt ilike ${like} escape '\\')
        and (${data.category} = '' or category = ${data.category})
      order by published_at desc nulls last, id desc
    `;
    const categories = await sql<{ category: string }>`
      select distinct category from blog_posts where status = 'published' order by category
    `;
    return {
      categories: categories.map((row) => row.category),
      posts: posts.map((post) => ({
        slug: post.slug,
        title: post.title,
        excerpt: post.excerpt,
        category: post.category,
        publishedLabel: post.published_label,
        readingMinutes: readingTime(post.body),
      })) satisfies PostCard[],
    };
  });

export const getPost = createServerFn({ method: "GET" })
  .validator((slug: string) => slug.trim().slice(0, 80))
  .handler(async ({ data: slug }) => {
    const sql = await ready();
    const [post] = await sql<{
      slug: string;
      title: string;
      excerpt: string;
      body: string;
      category: string;
      tags: string;
      seo_title: string;
      seo_description: string;
      published_label: string;
      published_iso: string;
      updated_iso: string;
    }>`
      select slug, title, excerpt, body, category, tags, seo_title, seo_description,
        to_char(coalesce(published_at, created_at), 'DD Mon YYYY') as published_label,
        to_char(coalesce(published_at, created_at) at time zone 'utc', 'YYYY-MM-DD') as published_iso,
        to_char(updated_at at time zone 'utc', 'YYYY-MM-DD') as updated_iso
      from blog_posts
      where slug = ${slug} and status = 'published'
    `;
    if (!post) return null;
    const related = await sql<PostCard>`
      select slug, title, excerpt, category,
        to_char(coalesce(published_at, created_at), 'DD Mon YYYY') as "publishedLabel",
        1 as "readingMinutes"
      from blog_posts
      where status = 'published' and category = ${post.category} and slug <> ${slug}
      order by published_at desc nulls last
      limit 3
    `;
    return {
      ...post,
      publishedLabel: post.published_label,
      readingMinutes: readingTime(post.body),
      related: related.map((item) => ({
        slug: item.slug,
        title: item.title,
        excerpt: item.excerpt,
        category: item.category,
        publishedLabel: String(item.publishedLabel ?? ""),
        readingMinutes: 1,
      })),
    };
  });

export const submitEnquiry = createServerFn({ method: "POST" })
  .validator((input: unknown) => input)
  .handler(async ({ data }): Promise<EnquiryResult> => {
    const parsed = enquirySchema.safeParse(data);
    if (!parsed.success) {
      return {
        ok: false,
        error: "Please correct the highlighted fields.",
        fields: fieldErrors(parsed.error),
      };
    }
    const value = parsed.data;
    if (value.companyWebsite.trim()) {
      return { ok: false, error: "The form could not be sent. Please try again." };
    }
    const mobile = normalizeMobile(value.mobile);
    if (!/^[6-9]\d{9}$/.test(mobile)) {
      return {
        ok: false,
        error: "Enter a valid 10-digit Indian mobile number.",
        fields: { mobile: "Enter a valid 10-digit Indian mobile number." },
      };
    }
    const blob = `${value.fullName}\n${value.message}\n${value.city}`;
    if (containsSensitive(blob)) {
      return {
        ok: false,
        error:
          "Please remove Aadhaar, PAN, passwords, OTPs, or card numbers. This form is not a place for them.",
      };
    }
    const sql = await ready();
    const [{ n }] = await sql<{ n: number }>`
      select count(*)::int as n from enquiries
      where mobile = ${mobile} and created_at > now() - interval '1 day'
    `;
    if (n >= 3) {
      return {
        ok: false,
        error: "This mobile number already has several enquiries today. Please wait before sending another.",
      };
    }
    let serviceSlug = "";
    let serviceLabel = "Not sure yet";
    if (value.serviceSlug !== "general") {
      const [service] = await sql<{ slug: string; title: string }>`
        select slug, title from services where slug = ${value.serviceSlug} and published = true
      `;
      if (!service) {
        return { ok: false, error: "Please choose a service from the list.", fields: { serviceSlug: "Choose a service." } };
      }
      serviceSlug = service.slug;
      serviceLabel = service.title;
    }
    const source = value.source.replace(/[^a-z0-9_-]/gi, "").slice(0, 40) || "other";
    let reference = makeReference();
    for (let attempt = 0; attempt < 3; attempt += 1) {
      try {
        await sql`
          insert into enquiries (
            reference, full_name, mobile, email, customer_type, service_slug, service_label,
            state, city, contact_method, message, consent, source, utm_source, utm_medium,
            utm_campaign, utm_content, utm_term, status
          ) values (
            ${reference}, ${value.fullName}, ${mobile}, ${value.email.toLowerCase()},
            ${value.customerType}, ${serviceSlug}, ${serviceLabel}, ${value.state}, ${value.city},
            ${value.contactMethod}, ${value.message}, true, ${source}, ${value.utmSource},
            ${value.utmMedium}, ${value.utmCampaign}, ${value.utmContent}, ${value.utmTerm}, 'new'
          )
        `;
        break;
      } catch (error) {
        const message = error instanceof Error ? error.message : "";
        if (!/unique|duplicate/i.test(message) || attempt === 2) throw error;
        reference = makeReference();
      }
    }
    await sql`
      insert into enquiry_status_history (enquiry_id, from_status, to_status, actor_user_id)
      select id, '', 'new', 'public' from enquiries where reference = ${reference}
    `;
    await sql`
      insert into notification_outbox (kind, reference, detail, status)
      values (
        'enquiry',
        ${reference},
        'Enquiry saved. Admin and customer emails were not sent because no mail provider is configured.',
        'skipped'
      )
    `;
    return { ok: true, reference };
  });

export const subscribeNewsletter = createServerFn({ method: "POST" })
  .validator((email: unknown) => (typeof email === "string" ? email.trim().toLowerCase() : ""))
  .handler(async ({ data: email }) => {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 160) {
      return { ok: false as const, error: "Enter a valid email address." };
    }
    const sql = await ready();
    await sql`
      insert into subscribers (email) values (${email})
      on conflict (email) do nothing
    `;
    return { ok: true as const };
  });

export const getSitemapEntries = createServerFn({ method: "GET" }).handler(async () => {
  const sql = await ready();
  const services = await sql<{ slug: string }>`select slug from services where published = true order by sort`;
  const posts = await sql<{ slug: string }>`select slug from blog_posts where status = 'published' order by id`;
  return { services: services.map((row) => row.slug), posts: posts.map((row) => row.slug) };
});
