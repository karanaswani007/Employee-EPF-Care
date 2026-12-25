import { Link, Navigate, Outlet, useRouterState } from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
import { SignInGate, UserButton } from "@/lib/auth/gates";
import { getMyAccess } from "@/lib/site/admin-api";
import { can, type Role } from "@/lib/site/validation";
import { Logo } from "@/components/site/chrome";

type Access =
  | { kind: "staff"; role: Role; name: string; email: string }
  | { kind: "none"; bootstrap: boolean; name: string; email: string }
  | { kind: "pending"; name: string; email: string }
  | { kind: "verified"; name: string; email: string }
  | { kind: "rejected"; name: string; email: string }
  | { kind: "inactive"; name: string; email: string };

const links = [
  { to: "/admin", label: "Overview" },
  { to: "/admin/enquiries", label: "Enquiries", area: "enquiry" },
  { to: "/admin/services", label: "Services", area: "content" },
  { to: "/admin/blog", label: "Articles", area: "content" },
  { to: "/admin/faqs", label: "FAQs", area: "content" },
  { to: "/admin/testimonials", label: "Testimonials", area: "content" },
  { to: "/admin/audiences", label: "Audiences", area: "content" },
  { to: "/admin/legal", label: "Legal", area: "content" },
  { to: "/admin/settings", label: "Settings", area: "content" },
  { to: "/admin/team", label: "Team", area: "team" },
  { to: "/admin/requests", label: "Access requests", area: "access_review" },
  { to: "/admin/audit", label: "Activity", area: "audit" },
] as const;

export function AdminLayout() {
  return <SignInGate fallback={<Navigate to="/login" replace />}><Gate /></SignInGate>;
}

function Gate() {
  const [access, setAccess] = useState<Access | "loading" | "error">("loading");

  function load() {
    setAccess("loading");
    void getMyAccess()
      .then((value) => setAccess(value))
      .catch(() => setAccess("error"));
  }

  useEffect(() => {
    load();
  }, []);

  if (access === "loading") return <p className="p-10 text-muted">Checking staff access…</p>;
  if (access === "error") return <p className="p-10">We could not confirm this session. Refresh and try again.</p>;
  if (access.kind === "inactive") {
    return <main className="p-10"><h1 className="text-2xl font-semibold text-navy">Access paused</h1><p className="mt-2">A super admin has deactivated this account.</p></main>;
  }
  if (access.kind === "pending" || access.kind === "verified" || access.kind === "rejected") {
    const title = access.kind === "pending"
      ? "Access request under review"
      : access.kind === "verified"
        ? "Identity verified"
        : "Access request declined";
    const message = access.kind === "pending"
      ? "Admin must review your request. You cannot access the dashboard while it is pending."
      : access.kind === "verified"
        ? "Your request was verified. A super admin must assign your dashboard role before you can access staff tools."
        : "Your request was declined. You can submit a new request from the sign-in page.";
    return (
      <main className="grid min-h-screen place-items-center bg-paper px-4">
        <section className="w-full max-w-lg rounded-2xl border border-line bg-card p-6 shadow-card">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm text-muted">{access.name || access.email}</p>
              <h1 className="mt-2 font-display text-2xl font-semibold text-navy">{title}</h1>
            </div>
            <UserButton />
          </div>
          <p className="mt-3 text-sm leading-6 text-muted">{message}</p>
          <Link to="/login" className="mt-5 inline-block text-sm font-medium text-royal underline">Return to sign in</Link>
        </section>
      </main>
    );
  }
  if (access.kind === "none") {
    return (
      <main className="grid min-h-screen place-items-center bg-paper px-4">
        <section className="w-full max-w-lg rounded-2xl border border-line bg-card p-6 shadow-card">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm text-muted">{access.name || access.email}</p>
              <h1 className="mt-2 font-display text-2xl font-semibold text-navy">No administrator access</h1>
            </div>
            <UserButton />
          </div>
          <p className="mt-3 text-sm leading-6 text-muted">
            This account has no staff role or pending request. Request access from the sign-in page, or ask a super admin for an invitation.
          </p>
          <Link to="/login" className="mt-5 inline-block text-sm font-medium text-royal underline">Go to sign in</Link>
        </section>
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-paper lg:grid lg:grid-cols-[240px_1fr]">
      <aside className="border-b border-line bg-navy text-on-navy lg:min-h-screen lg:border-b-0">
        <div className="px-4 py-4"><Logo light /></div>
        <nav className="flex gap-2 overflow-auto px-3 pb-4 lg:block lg:space-y-1" aria-label="Staff">
          {links.filter((link) => !("area" in link) || can(access.role, link.area)).map((link) => (
            <AdminLink key={link.to} to={link.to} label={link.label} />
          ))}
          <Link to="/" className="block rounded-md px-3 py-2 text-sm text-on-navy/80 hover:bg-navy-deep">View site</Link>
        </nav>
      </aside>
      <div>
        <div className="flex items-center justify-between gap-3 border-b border-line bg-card px-4 py-3">
          <p className="text-sm text-muted">{access.role.replace(/_/g, " ")} · {access.email || access.name}</p>
          <UserButton />
        </div>
        <div className="px-4 py-6">
          <Outlet />
        </div>
      </div>
    </div>
  );
}

function AdminLink({ to, label }: { to: (typeof links)[number]["to"]; label: string }) {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const active = to === "/admin" ? pathname === "/admin" : pathname.startsWith(to);
  return (
    <Link
      to={to}
      className={`block whitespace-nowrap rounded-md px-3 py-2 text-sm ${active ? "bg-card text-navy" : "text-on-navy hover:bg-navy-deep"}`}
    >
      {label}
    </Link>
  );
}

export function Panel({ title, children, action }: { title: string; children: ReactNode; action?: ReactNode }) {
  return (
    <section>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-semibold text-navy">{title}</h1>
        {action}
      </div>
      {children}
    </section>
  );
}

export function Notice({ error }: { error: string }) {
  if (!error) return null;
  return <p role="alert" className="mb-4 rounded-md bg-paper px-3 py-2 text-sm text-danger">{error}</p>;
}
