alter table site_settings
  add column if not exists founder_photo text not null default '',
  add column if not exists founder_linkedin text not null default '',
  add column if not exists founder_facebook text not null default '',
  add column if not exists founder_youtube text not null default '',
  add column if not exists founder_instagram text not null default '';
