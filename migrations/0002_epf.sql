-- Employee EPF Care India — content, enquiries, and staff roles.

create table if not exists site_settings (
  id int primary key check (id = 1),
  brand_name text not null,
  tagline text not null,
  topbar_label text not null,
  founder_name text not null,
  founder_role text not null,
  founder_bio text not null,
  about_heading text not null,
  about_body text not null,
  mission text not null,
  vision text not null,
  values_text text not null,
  approach text not null,
  why_connect text not null,
  why_points text not null,
  process_json text not null,
  phone text not null default '',
  whatsapp text not null default '',
  email text not null default '',
  address text not null default '',
  map_query text not null default '',
  hours text not null default '',
  facebook text not null default '',
  linkedin text not null default '',
  youtube text not null default '',
  instagram text not null default '',
  footer_blurb text not null,
  hero_kicker text not null,
  hero_heading text not null,
  hero_sub text not null,
  cta_primary text not null,
  cta_secondary text not null,
  banner_title text not null,
  banner_body text not null,
  seo_title text not null,
  seo_description text not null,
  public_url text not null default '',
  ga_id text not null default '',
  gsc_verification text not null default '',
  whatsapp_message text not null default '',
  updated_at timestamptz not null default now()
);

create table if not exists services (
  id serial primary key,
  slug text not null unique,
  title text not null,
  icon text not null,
  summary text not null,
  body text not null,
  eligibility text not null,
  disclaimer text not null,
  seo_title text not null,
  seo_description text not null,
  published boolean not null default true,
  featured boolean not null default false,
  sort int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists service_points (
  id serial primary key,
  service_id int not null references services (id) on delete cascade,
  kind text not null check (kind in ('benefit', 'step')),
  sort int not null,
  title text not null,
  body text not null
);
create index if not exists service_points_service_idx on service_points (service_id, kind, sort);

create table if not exists service_faqs (
  id serial primary key,
  service_id int not null references services (id) on delete cascade,
  sort int not null,
  question text not null,
  answer text not null
);
create index if not exists service_faqs_service_idx on service_faqs (service_id, sort);

create table if not exists audiences (
  slug text primary key,
  title text not null,
  summary text not null,
  body text not null,
  points text not null,
  sort int not null
);

create table if not exists faqs (
  id serial primary key,
  category text not null,
  question text not null,
  answer text not null,
  sort int not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists faqs_published_idx on faqs (published, sort);

create table if not exists blog_posts (
  id serial primary key,
  slug text not null unique,
  title text not null,
  excerpt text not null,
  body text not null,
  category text not null,
  tags text not null default '',
  status text not null default 'draft' check (status in ('draft', 'published')),
  seo_title text not null,
  seo_description text not null,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists blog_posts_status_idx on blog_posts (status, published_at desc);

create table if not exists testimonials (
  id serial primary key,
  name text not null,
  role text not null,
  quote text not null,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists legal_pages (
  slug text primary key,
  title text not null,
  body text not null,
  needs_review boolean not null default true,
  updated_at timestamptz not null default now()
);

create table if not exists enquiries (
  id serial primary key,
  reference text not null unique,
  full_name text not null,
  mobile text not null,
  email text not null default '',
  customer_type text not null,
  service_slug text not null default '',
  service_label text not null default '',
  state text not null,
  city text not null,
  contact_method text not null,
  message text not null,
  consent boolean not null,
  source text not null default '',
  utm_source text not null default '',
  utm_medium text not null default '',
  utm_campaign text not null default '',
  utm_content text not null default '',
  utm_term text not null default '',
  status text not null default 'new' check (
    status in ('new', 'contacted', 'in_progress', 'converted', 'closed', 'spam')
  ),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists enquiries_status_idx on enquiries (status, created_at desc);
create index if not exists enquiries_mobile_idx on enquiries (mobile, created_at desc);

create table if not exists enquiry_notes (
  id serial primary key,
  enquiry_id int not null references enquiries (id) on delete cascade,
  author_user_id text not null,
  body text not null,
  created_at timestamptz not null default now()
);

create table if not exists enquiry_status_history (
  id serial primary key,
  enquiry_id int not null references enquiries (id) on delete cascade,
  from_status text not null,
  to_status text not null,
  actor_user_id text not null,
  created_at timestamptz not null default now()
);

create table if not exists staff (
  user_id text primary key references "user" (id) on delete cascade,
  role text not null check (role in ('super_admin', 'admin', 'enquiry_manager', 'content_manager')),
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists audit_log (
  id serial primary key,
  actor_user_id text not null,
  action text not null,
  entity text not null,
  entity_id text not null default '',
  detail text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists subscribers (
  id serial primary key,
  email text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists notification_outbox (
  id serial primary key,
  kind text not null,
  reference text not null default '',
  detail text not null,
  status text not null default 'skipped',
  created_at timestamptz not null default now()
);
