import { createFileRoute, Link } from "@tanstack/react-router";
import { markMissing } from "@/lib/site/seo";

export const Route = createFileRoute("/$")({
  loader: () => {
    markMissing();
    return null;
  },
  head: () => ({
    meta: [
      { title: "Page not found | Employee EPF Care India" },
      { name: "description", content: "That address is not on this site." },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: MissingPage,
});

function MissingPage() {
  return (
    <main className="mx-auto max-w-xl px-6 py-24 text-center">
      <p className="text-sm font-semibold text-royal">404</p>
      <h1 className="mt-2 font-display text-4xl font-semibold text-navy">Page not found</h1>
      <p className="mt-3 text-muted">That address is not on this site.</p>
      <Link to="/" className="mt-6 inline-flex h-11 items-center rounded-md bg-navy px-5 text-sm font-semibold text-on-navy">
        Back to home
      </Link>
    </main>
  );
}
