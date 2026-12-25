import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHero } from "@/components/site/chrome";
import { lines } from "@/lib/site/format";
import { btn } from "@/lib/site/ui";
import { getAudiences } from "@/lib/site/public-api";
import { pageHead } from "@/lib/site/seo";

export const Route = createFileRoute("/_public/who-we-serve")({
  loader: () => getAudiences(),
  head: ({ match }) =>
    pageHead({
      title: "Who We Serve | Employees, Employers, HR and Corporates",
      description: "How Employee EPF Care India works with individual employees, employers, HR departments, and corporate organisations.",
      path: "/who-we-serve",
      publicUrl: match.context.nav.settings.publicUrl,
    }),
  component: WhoPage,
});

function WhoPage() {
  const audiences = Route.useLoaderData();
  return (
    <>
      <PageHero
        kicker="Who we serve"
        title="Employees, employers, HR teams, and organisations"
        lede="The question changes with the person asking it. The independence does not."
      />
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-12">
        {audiences.map((audience) => (
          <section key={audience.slug} id={audience.slug} className="scroll-mt-28 rounded-2xl border border-line p-6">
            <h2 className="font-display text-2xl font-semibold text-navy">{audience.title}</h2>
            <p className="mt-2 text-muted">{audience.summary}</p>
            <p className="mt-4 leading-7">{audience.body}</p>
            <ul className="mt-4 list-disc space-y-1 pl-5 text-sm">
              {lines(audience.points).map((point) => <li key={point}>{point}</li>)}
            </ul>
          </section>
        ))}
        <Link to="/contact" className={btn()}>Contact our experts</Link>
      </div>
    </>
  );
}
