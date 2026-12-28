-- Replace the previous company name in existing website content.

update site_settings set
  brand_name = replace(brand_name, 'Employee EPF Care India', 'Employee EPF Care'),
  tagline = replace(tagline, 'Employee EPF Care India', 'Employee EPF Care'),
  topbar_label = replace(topbar_label, 'Employee EPF Care India', 'Employee EPF Care'),
  founder_bio = replace(founder_bio, 'Employee EPF Care India', 'Employee EPF Care'),
  about_body = replace(about_body, 'Employee EPF Care India', 'Employee EPF Care'),
  footer_blurb = replace(footer_blurb, 'Employee EPF Care India', 'Employee EPF Care'),
  hero_kicker = replace(hero_kicker, 'Employee EPF Care India', 'Employee EPF Care'),
  hero_heading = replace(hero_heading, 'Employee EPF Care India', 'Employee EPF Care'),
  hero_sub = replace(hero_sub, 'Employee EPF Care India', 'Employee EPF Care'),
  banner_title = replace(banner_title, 'Employee EPF Care India', 'Employee EPF Care'),
  banner_body = replace(banner_body, 'Employee EPF Care India', 'Employee EPF Care'),
  seo_title = replace(seo_title, 'Employee EPF Care India', 'Employee EPF Care'),
  seo_description = replace(seo_description, 'Employee EPF Care India', 'Employee EPF Care'),
  whatsapp_message = replace(whatsapp_message, 'Employee EPF Care India', 'Employee EPF Care')
where id = 1;

update services set
  title = replace(title, 'Employee EPF Care India', 'Employee EPF Care'),
  summary = replace(summary, 'Employee EPF Care India', 'Employee EPF Care'),
  body = replace(body, 'Employee EPF Care India', 'Employee EPF Care'),
  eligibility = replace(eligibility, 'Employee EPF Care India', 'Employee EPF Care'),
  disclaimer = replace(disclaimer, 'Employee EPF Care India', 'Employee EPF Care'),
  seo_title = replace(seo_title, 'Employee EPF Care India', 'Employee EPF Care'),
  seo_description = replace(seo_description, 'Employee EPF Care India', 'Employee EPF Care');

update audiences set
  title = replace(title, 'Employee EPF Care India', 'Employee EPF Care'),
  summary = replace(summary, 'Employee EPF Care India', 'Employee EPF Care'),
  body = replace(body, 'Employee EPF Care India', 'Employee EPF Care'),
  points = replace(points, 'Employee EPF Care India', 'Employee EPF Care');

update faqs set
  question = replace(question, 'Employee EPF Care India', 'Employee EPF Care'),
  answer = replace(answer, 'Employee EPF Care India', 'Employee EPF Care');

update blog_posts set
  title = replace(title, 'Employee EPF Care India', 'Employee EPF Care'),
  excerpt = replace(excerpt, 'Employee EPF Care India', 'Employee EPF Care'),
  body = replace(body, 'Employee EPF Care India', 'Employee EPF Care'),
  category = replace(category, 'Employee EPF Care India', 'Employee EPF Care'),
  tags = replace(tags, 'Employee EPF Care India', 'Employee EPF Care');

update legal_pages set
  title = replace(title, 'Employee EPF Care India', 'Employee EPF Care'),
  body = replace(body, 'Employee EPF Care India', 'Employee EPF Care');
