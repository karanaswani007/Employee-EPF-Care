import { createFileRoute, Link, Outlet } from "@tanstack/react-router";
import { Analytics, SiteFooter, SiteHeader, WhatsAppFloat } from "@/components/site/chrome";

export const Route = createFileRoute("/_public")({
  component: PublicLayout,
  notFoundComponent: PublicNotFound,
});

function PublicLayout() {
  const { nav } = Route.useRouteContext();
  return (
    <>
      <a className="skip-link" href="#content">Skip to content</a>
      <SiteHeader nav={nav} />
      <main id="content">
        <Outlet />
      </main>
      <SiteFooter nav={nav} />
      <WhatsAppFloat nav={nav} />
      <Analytics gaId={nav.settings.gaId} />
    </>
  );
}

function PublicNotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <p className="text-sm font-semibold text-royal">404</p>
      <h1 className="mt-2 font-display text-4xl font-semibold text-navy">Page not found</h1>
      <p className="mt-3 text-muted">That page is not on this site. Try a service, an article, or the contact form.</p>
      <Link to="/" className="mt-6 inline-flex h-11 items-center rounded-md bg-navy px-5 text-sm font-semibold text-on-navy">
        Back to home
      </Link>
    </div>
  );
}
