import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { PageHero } from "@/components/site/chrome";
import { fieldClass } from "@/lib/site/ui";
import { getBlogList } from "@/lib/site/public-api";
import { absoluteUrl, pageHead } from "@/lib/site/seo";

export const Route = createFileRoute("/_public/blog/")({
  validateSearch: (search: Record<string, unknown>) => ({
    q: typeof search.q === "string" ? search.q.slice(0, 80) : "",
    category: typeof search.category === "string" ? search.category.slice(0, 40) : "",
  }),
  loaderDeps: ({ search }) => search,
  loader: ({ deps }) => getBlogList({ data: deps }),
  head: ({ loaderData, match }) => {
    if (!loaderData) return {};
    const search = match.search as { q?: string; category?: string };
    const filtered = Boolean(search.q || search.category);
    const publicUrl = match.context.nav.settings.publicUrl;
    return pageHead({
      title: filtered ? "Search articles | Knowledge Centre" : "Knowledge Centre | PF, ESI and Payroll Articles",
      description: "Plain-language articles on EPF, ESI, and payroll. General information, not legal advice.",
      path: "/blog",
      publicUrl,
      index: !filtered,
      jsonLd: filtered
        ? undefined
        : {
            "@context": "https://schema.org",
            "@type": "Blog",
            name: "Knowledge centre",
            description: "Plain-language articles on EPF, ESI, and payroll.",
            blogPost: loaderData.posts.map((post) => ({
              "@type": "BlogPosting",
              headline: post.title,
              url: absoluteUrl(publicUrl, `/blog/${post.slug}`),
            })),
          },
    });
  },
  component: BlogPage,
});

function BlogPage() {
  const data = Route.useLoaderData();
  const search = Route.useSearch();
  const navigate = useNavigate();
  const [q, setQ] = useState(search.q);
  return (
    <>
      <PageHero kicker="Knowledge centre" title="Articles" lede="General information for employees and HR teams. Not a substitute for the current official instruction." />
      <div className="mx-auto max-w-6xl px-4 py-10">
        <form
          className="flex flex-col gap-3 sm:flex-row"
          role="search"
          onSubmit={(event) => {
            event.preventDefault();
            void navigate({ to: "/blog", search: { q, category: search.category } });
          }}
        >
          <input className={fieldClass()} value={q} onChange={(event) => setQ(event.target.value)} placeholder="Search articles" aria-label="Search articles" />
          <button className="h-11 rounded-md bg-navy px-4 text-sm font-semibold text-on-navy" type="submit">Search</button>
        </form>
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" className="rounded-full border border-line px-3 py-1 text-sm" onClick={() => void navigate({ to: "/blog", search: { q: "", category: "" } })}>All</button>
          {data.categories.map((category) => (
            <button
              key={category}
              type="button"
              className="rounded-full border border-line px-3 py-1 text-sm"
              onClick={() => void navigate({ to: "/blog", search: { q: search.q, category } })}
            >
              {category}
            </button>
          ))}
        </div>
        {data.posts.length === 0 ? <p className="mt-8 text-muted">No articles match that search.</p> : null}
        <ul className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {data.posts.map((post) => (
            <li key={post.slug}>
              <article className="h-full">
                <Link to="/blog/$slug" params={{ slug: post.slug }} className="block h-full rounded-2xl border border-line p-5 hover:border-royal">
                  <p className="text-xs font-semibold uppercase tracking-wide text-royal">{post.category}</p>
                  <h2 className="mt-2 font-display text-xl font-semibold text-navy">{post.title}</h2>
                  <p className="mt-2 text-sm text-muted">{post.excerpt}</p>
                  <p className="mt-4 text-xs text-muted">{post.publishedLabel} · {post.readingMinutes} min read</p>
                </Link>
              </article>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
