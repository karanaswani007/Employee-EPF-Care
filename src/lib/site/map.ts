import type { Settings } from "./types";

type Row = Record<string, unknown>;

function str(row: Row, key: string): string {
  const value = row[key];
  return typeof value === "string" ? value : value == null ? "" : String(value);
}

export function mapSettings(row: Row): Settings {
  return {
    brandName: str(row, "brand_name"),
    tagline: str(row, "tagline"),
    topbarLabel: str(row, "topbar_label"),
    founderName: str(row, "founder_name"),
    founderRole: str(row, "founder_role"),
    founderBio: str(row, "founder_bio"),
    founderPhoto: str(row, "founder_photo"),
    founderLinkedin: str(row, "founder_linkedin"),
    founderFacebook: str(row, "founder_facebook"),
    founderYoutube: str(row, "founder_youtube"),
    founderInstagram: str(row, "founder_instagram"),
    aboutHeading: str(row, "about_heading"),
    aboutBody: str(row, "about_body"),
    mission: str(row, "mission"),
    vision: str(row, "vision"),
    valuesText: str(row, "values_text"),
    approach: str(row, "approach"),
    whyConnect: str(row, "why_connect"),
    whyPoints: str(row, "why_points"),
    processJson: str(row, "process_json"),
    phone: str(row, "phone"),
    whatsapp: str(row, "whatsapp"),
    email: str(row, "email"),
    address: str(row, "address"),
    mapQuery: str(row, "map_query"),
    hours: str(row, "hours"),
    facebook: str(row, "facebook"),
    linkedin: str(row, "linkedin"),
    youtube: str(row, "youtube"),
    instagram: str(row, "instagram"),
    footerBlurb: str(row, "footer_blurb"),
    heroKicker: str(row, "hero_kicker"),
    heroHeading: str(row, "hero_heading"),
    heroSub: str(row, "hero_sub"),
    ctaPrimary: str(row, "cta_primary"),
    ctaSecondary: str(row, "cta_secondary"),
    bannerTitle: str(row, "banner_title"),
    bannerBody: str(row, "banner_body"),
    seoTitle: str(row, "seo_title"),
    seoDescription: str(row, "seo_description"),
    publicUrl: str(row, "public_url"),
    gaId: str(row, "ga_id"),
    gscVerification: str(row, "gsc_verification"),
    whatsappMessage: str(row, "whatsapp_message"),
  };
}
