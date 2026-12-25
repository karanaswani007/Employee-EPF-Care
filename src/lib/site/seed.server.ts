import { getSql, type Sql } from "@/lib/db";
import {
  audiencesSeed,
  faqsSeed,
  legalSeed,
  postsSeed,
  servicesSeed,
  settingsSeed,
} from "./seed-data";

const globalRef = globalThis as { __epfSeed?: Promise<void> };

export function ensureSeed(): Promise<void> {
  globalRef.__epfSeed ??= run().catch((error) => {
    globalRef.__epfSeed = undefined;
    throw error;
  });
  return globalRef.__epfSeed;
}

async function run(): Promise<void> {
  const sql = await getSql();
  const s = settingsSeed;
  await sql`
    insert into site_settings (
      id, brand_name, tagline, topbar_label, founder_name, founder_role, founder_bio,
      founder_photo, founder_linkedin, founder_facebook, founder_youtube, founder_instagram,
      about_heading, about_body, mission, vision, values_text, approach, why_connect,
      why_points, process_json, phone, whatsapp, email, address, map_query, hours,
      facebook, linkedin, youtube, instagram, footer_blurb, hero_kicker, hero_heading,
      hero_sub, cta_primary, cta_secondary, banner_title, banner_body, seo_title,
      seo_description, public_url, ga_id, gsc_verification, whatsapp_message
    ) values (
      1, ${s.brandName}, ${s.tagline}, ${s.topbarLabel}, ${s.founderName}, ${s.founderRole},
      ${s.founderBio}, ${s.founderPhoto}, ${s.founderLinkedin}, ${s.founderFacebook},
      ${s.founderYoutube}, ${s.founderInstagram}, ${s.aboutHeading}, ${s.aboutBody}, ${s.mission}, ${s.vision},
      ${s.valuesText}, ${s.approach}, ${s.whyConnect}, ${s.whyPoints},
      ${JSON.stringify(s.process)}, ${s.phone}, ${s.whatsapp}, ${s.email}, ${s.address},
      ${s.mapQuery}, ${s.hours}, ${s.facebook}, ${s.linkedin}, ${s.youtube}, ${s.instagram},
      ${s.footerBlurb}, ${s.heroKicker}, ${s.heroHeading}, ${s.heroSub}, ${s.ctaPrimary},
      ${s.ctaSecondary}, ${s.bannerTitle}, ${s.bannerBody}, ${s.seoTitle}, ${s.seoDescription},
      ${s.publicUrl}, ${s.gaId}, ${s.gscVerification}, ${s.whatsappMessage}
    )
    on conflict (id) do nothing
  `;

  for (const item of servicesSeed) {
    const inserted = await sql<{ id: number }>`
      insert into services (
        slug, title, icon, summary, body, eligibility, disclaimer, seo_title,
        seo_description, published, featured, sort
      ) values (
        ${item.slug}, ${item.title}, ${item.icon}, ${item.summary}, ${item.body},
        ${item.eligibility}, ${item.disclaimer}, ${item.seoTitle}, ${item.seoDescription},
        true, ${item.featured}, ${item.sort}
      )
      on conflict (slug) do nothing
      returning id
    `;
    const existing =
      inserted[0] ??
      (
        await sql<{ id: number }>`select id from services where slug = ${item.slug}`
      )[0];
    if (!existing) continue;
    const [{ n }] = await sql<{ n: number }>`
      select count(*)::int as n from service_points where service_id = ${existing.id}
    `;
    if (n > 0) continue;
    await insertPoints(sql, existing.id, "benefit", item.benefits);
    await insertPoints(sql, existing.id, "step", item.steps);
    for (const [index, faq] of item.faqs.entries()) {
      await sql`
        insert into service_faqs (service_id, sort, question, answer)
        values (${existing.id}, ${(index + 1) * 10}, ${faq.question}, ${faq.answer})
      `;
    }
  }

  for (const item of audiencesSeed) {
    await sql`
      insert into audiences (slug, title, summary, body, points, sort)
      values (${item.slug}, ${item.title}, ${item.summary}, ${item.body}, ${item.points}, ${item.sort})
      on conflict (slug) do nothing
    `;
  }

  for (const item of faqsSeed) {
    const found = await sql<{ id: number }>`
      select id from faqs where question = ${item.question} limit 1
    `;
    if (found.length) continue;
    await sql`
      insert into faqs (category, question, answer, sort, published)
      values (${item.category}, ${item.question}, ${item.answer}, ${item.sort}, true)
    `;
  }

  for (const item of postsSeed) {
    await sql`
      insert into blog_posts (
        slug, title, excerpt, body, category, tags, status, seo_title, seo_description, published_at
      ) values (
        ${item.slug}, ${item.title}, ${item.excerpt}, ${item.body}, ${item.category}, ${item.tags},
        'published', ${item.seoTitle}, ${item.seoDescription}, now()
      )
      on conflict (slug) do nothing
    `;
  }

  for (const item of legalSeed) {
    await sql`
      insert into legal_pages (slug, title, body, needs_review)
      values (${item.slug}, ${item.title}, ${item.body}, true)
      on conflict (slug) do nothing
    `;
  }
}

async function insertPoints(
  sql: Sql,
  serviceId: number,
  kind: "benefit" | "step",
  points: { title: string; body: string }[],
): Promise<void> {
  for (const [index, point] of points.entries()) {
    await sql`
      insert into service_points (service_id, kind, sort, title, body)
      values (${serviceId}, ${kind}, ${(index + 1) * 10}, ${point.title}, ${point.body})
    `;
  }
}
