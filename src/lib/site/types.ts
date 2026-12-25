export type Settings = {
  brandName: string;
  tagline: string;
  topbarLabel: string;
  founderName: string;
  founderRole: string;
  founderBio: string;
  founderPhoto: string;
  founderLinkedin: string;
  founderFacebook: string;
  founderYoutube: string;
  founderInstagram: string;
  aboutHeading: string;
  aboutBody: string;
  mission: string;
  vision: string;
  valuesText: string;
  approach: string;
  whyConnect: string;
  whyPoints: string;
  processJson: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  mapQuery: string;
  hours: string;
  facebook: string;
  linkedin: string;
  youtube: string;
  instagram: string;
  footerBlurb: string;
  heroKicker: string;
  heroHeading: string;
  heroSub: string;
  ctaPrimary: string;
  ctaSecondary: string;
  bannerTitle: string;
  bannerBody: string;
  seoTitle: string;
  seoDescription: string;
  publicUrl: string;
  gaId: string;
  gscVerification: string;
  whatsappMessage: string;
};

export type NavService = { slug: string; title: string; icon: string };
export type NavAudience = { slug: string; title: string };

export type NavData = {
  settings: Settings;
  services: NavService[];
  audiences: NavAudience[];
};

export type Point = { title: string; body: string };
export type Qa = { question: string; answer: string };

export type ServiceCard = {
  slug: string;
  title: string;
  icon: string;
  summary: string;
};

export type ServiceDetail = ServiceCard & {
  id: number;
  body: string;
  eligibility: string;
  disclaimer: string;
  seoTitle: string;
  seoDescription: string;
  benefits: Point[];
  steps: Point[];
  faqs: Qa[];
};

export type PostCard = {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  publishedLabel: string;
  readingMinutes: number;
};

export type Audience = {
  slug: string;
  title: string;
  summary: string;
  body: string;
  points: string;
};

export type FaqItem = {
  id: number;
  category: string;
  question: string;
  answer: string;
};

export type Testimonial = {
  id: number;
  name: string;
  role: string;
  quote: string;
};

export type EnquiryResult =
  | { ok: true; reference: string }
  | { ok: false; error: string; fields?: Record<string, string> };
