import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Breadcrumb } from "@/components/site/chrome";
import { RichText } from "@/components/site/rich";
import { getPost } from "@/lib/site/public-api";
import { absoluteUrl, breadcrumbLd, markMissing, pageHead } from "@/lib/site/seo";

export const Route = createFileRoute("/_public/blog/$slug")({
  loader: async ({ params }) => {
    const post = await getPost({ data: params.slug });
    if (!post) {
      markMissing();
      throw notFound();
    }
    return post;
  },
  head: ({ loaderData, match }) => {
    if (!loaderData) return {};
    const settings = match.context.nav.settings;
    const path = `/blog/${loaderData.slug}`;
    const url = absoluteUrl(settings.publicUrl, path);
    return pageHead({
      title: loaderData.seo_title || loaderData.title,
      description: loaderData.seo_description || loaderData.excerpt,
      path,
      publicUrl: settings.publicUrl,
      jsonLd: [
        breadcrumbLd([
          { name: "Home", url: absoluteUrl(settings.publicUrl, "/") },
          { name: "Articles", url: absoluteUrl(settings.publicUrl, "/blog") },
          { name: loaderData.title, url },
        ]),
        {
          "@context": "https://schema.org",
          "@type": "BlogPosting",
          headline: loaderData.title,
          description: loaderData.seo_description || loaderData.excerpt,
          datePublished: loaderData.published_iso,
          dateModified: loaderData.updated_iso,
          articleSection: loaderData.category,
          inLanguage: "en-IN",
          mainEntityOfPage: url,
          author: { "@type": "Organization", name: settings.brandName },
          publisher: { "@type": "Organization", name: settings.brandName },
        },
      ],
    });
  },
  component: PostPage,
});

function PostPage() {
  const post = Route.useLoaderData();
  const tags = post.tags.split(",").map((tag) => tag.trim()).filter(Boolean);
  return (
    <article className="mx-auto max-w-3xl px-4 py-10">
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Blog", href: "/blog" }, { label: post.title }]} />
      <p className="mt-6 text-sm font-semibold text-royal">{post.category}</p>
      <h1 className="mt-2 font-display text-4xl font-semibold text-navy">{post.title}</h1>
      <p className="mt-3 text-sm text-muted">
        <time dateTime={post.published_iso}>{post.publishedLabel}</time>
        {" · "}
        {post.readingMinutes} min read
      </p>
      <RichText text={post.body} />
      {tags.length ? (
        <ul className="mt-8 flex flex-wrap gap-2">
          {tags.map((tag) => <li key={tag} className="rounded-full bg-paper px-3 py-1 text-xs">{tag}</li>)}
        </ul>
      ) : null}
      <Share title={post.title} />
      <p className="mt-8 text-sm text-muted">General information, not legal, tax, or government advice.</p>
      {post.related.length ? (
        <aside className="mt-10">
          <h2 className="font-display text-xl font-semibold text-navy">Related articles</h2>
          <ul className="mt-3 space-y-2">
            {post.related.map((item) => (
              <li key={item.slug}>
                <Link to="/blog/$slug" params={{ slug: item.slug }} className="text-royal hover:underline">{item.title}</Link>
              </li>
            ))}
          </ul>
        </aside>
      ) : null}
    </article>
  );
}

function Share({ title }: { title: string }) {
  const [url, setUrl] = useState("");
  useEffect(() => setUrl(window.location.href), []);
  if (!url) return null;
  const encoded = encodeURIComponent(url);
  const text = encodeURIComponent(title);
  return (
    <p className="mt-8 flex flex-wrap gap-3 text-sm">
      <span className="font-semibold">Share</span>
      <a className="text-royal underline" href={`https://twitter.com/intent/tweet?url=${encoded}&text=${text}`} target="_blank" rel="noopener noreferrer">X</a>
      <a className="text-royal underline" href={`https://www.linkedin.com/sharing/share-offsite/?url=${encoded}`} target="_blank" rel="noopener noreferrer">LinkedIn</a>
      <a className="text-royal underline" href={`https://wa.me/?text=${text}%20${encoded}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>
    </p>
  );
}
