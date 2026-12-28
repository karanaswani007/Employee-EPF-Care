import { createRootRoute, HeadContent, Outlet, Scripts } from "@tanstack/react-router";
import { AuthProvider } from "@/lib/auth/provider";
import { PreviewHostBridge } from "@/components/preview-host-bridge";
import { getNav } from "@/lib/site/public-api";
import appCss from "../styles.css?url";

export const Route = createRootRoute({
  beforeLoad: async () => ({ nav: await getNav() }),
  head: ({ match }) => {
    const nav = match.context as {
      nav?: { settings: { seoTitle: string; seoDescription: string; gscVerification: string } };
    };
    const title = nav.nav?.settings.seoTitle || "Employee EPF Care";
    const description =
      nav.nav?.settings.seoDescription ||
      "Independent PF, ESI, payroll and employer compliance consultancy across India.";
    const gsc = nav.nav?.settings.gscVerification ?? "";
    const meta: { charSet?: string; name?: string; content?: string; title?: string }[] = [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title },
      { name: "description", content: description },
      { name: "robots", content: "index, follow, max-image-preview:large" },
      { name: "referrer", content: "strict-origin-when-cross-origin" },
      { name: "theme-color", content: "#0A2D58" },
    ];
    if (/^[A-Za-z0-9_-]{8,80}$/.test(gsc)) {
      meta.push({ name: "google-site-verification", content: gsc });
    }
    return {
      meta,
      links: [
        { rel: "icon", type: "image/png", href: "/employee-epf-care.png" },
        { rel: "stylesheet", href: appCss },
        { rel: "preconnect", href: "https://fonts.googleapis.com" },
        { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
        {
          rel: "stylesheet",
          href: "https://fonts.googleapis.com/css2?family=Lora:wght@500;600;700&family=Source+Sans+3:wght@400;500;600;700&display=swap",
        },
        { rel: "manifest", href: "/__grok/manifest.webmanifest" },
        { rel: "apple-touch-icon", href: "/__grok/icon-180.png" },
      ],
    };
  },
  component: RootDocument,
  notFoundComponent: NotFound,
});

function RootDocument() {
  return (
    <html lang="en-IN" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        <PreviewHostBridge />
        <AuthProvider>
          <Outlet />
        </AuthProvider>
        <Scripts />
      </body>
    </html>
  );
}

function NotFound() {
  return (
    <main className="mx-auto max-w-xl px-6 py-24 text-center">
      <h1 className="font-display text-4xl font-semibold text-navy">Page not found</h1>
      <p className="mt-3 text-muted">That address is not on this site.</p>
      <a href="/" className="mt-6 inline-flex h-11 items-center rounded-md bg-navy px-5 text-sm font-semibold text-on-navy">
        Back to home
      </a>
    </main>
  );
}
