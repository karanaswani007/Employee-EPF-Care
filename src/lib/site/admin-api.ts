import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";
import { csvCell, isUniqueError, slugify } from "./format";
import { mapSettings } from "./map";
import type { Settings } from "./types";
import { can, enquiryStatuses, roles, type Role } from "./validation";

type Area = "enquiry" | "content" | "team" | "delete" | "audit" | "access_review";
type SerializableRow = Record<string, string | number | boolean | null>;

type AdminEnquiry = {
  id: number;
  reference: string;
  full_name: string;
  mobile: string;
  email: string;
  customer_type: string;
  service_slug: string;
  service_label: string;
  state: string;
  city: string;
  contact_method: string;
  message: string;
  source: string;
  utm_source: string;
  utm_medium: string;
  utm_campaign: string;
  utm_content: string;
  utm_term: string;
  status: string;
  created_label: string;
};

async function db() {
  const { ensureSeed } = await import("./seed.server");
  await ensureSeed();
  const { getSql } = await import("@/lib/db");
  return getSql();
}

async function staffOf(userId: string) {
  const sql = await db();
  const [staff] = await sql<{ role: Role; active: boolean }>`
    select role, active from staff where user_id = ${userId}
  `;
  const [{ n }] = await sql<{ n: number }>`select count(*)::int as n from staff`;
  const [user] = await sql<{ name: string; email: string }>`
    select name, email from "user" where id = ${userId}
  `;
  return { sql, staff: staff ?? null, staffCount: n, user: user ?? null };
}

async function allow(userId: string, area: Area) {
  const ctx = await staffOf(userId);
  if (!ctx.staff?.active || !can(ctx.staff.role, area)) {
    throw new Error("You do not have permission for this action.");
  }
  return ctx;
}

async function audit(
  sql: Awaited<ReturnType<typeof db>>,
  actor: string,
  action: string,
  entity: string,
  entityId: string,
  detail = "",
) {
  await sql`
    insert into audit_log (actor_user_id, action, entity, entity_id, detail)
    values (${actor}, ${action}, ${entity}, ${entityId}, ${detail.slice(0, 500)})
  `;
}

export const getMyAccess = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const ctx = await staffOf(context.userId);
    const name = ctx.user?.name ?? "";
    const email = ctx.user?.email ?? "";
    if (!ctx.staff) {
      const [request] = await ctx.sql<{ status: "pending" | "verified" | "rejected" }>`
        select status from staff_access_requests where user_id = ${context.userId}
      `;
      if (request?.status === "pending") return { kind: "pending" as const, name, email };
      if (request?.status === "verified") return { kind: "verified" as const, name, email };
      if (request?.status === "rejected") return { kind: "rejected" as const, name, email };
      return { kind: "none" as const, bootstrap: false, name, email };
    }
    if (!ctx.staff.active) return { kind: "inactive" as const, name, email };
    return { kind: "staff" as const, role: ctx.staff.role, name, email };
  });

export const claimWorkspace = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async () => ({
    ok: false as const,
    error: "Initial administrator access must be provisioned by the site owner.",
  }));

export const getAdminLoginStatus = createServerFn({ method: "GET" }).handler(async () => {
  const sql = await db();
  const { bootstrapInitialAdmin } = await import("@/lib/auth/bootstrap.server");
  const bootstrap = await bootstrapInitialAdmin(sql);
  const [{ n: ready }] = await sql<{ n: number }>`
    select count(*)::int as n
    from staff s
    join "account" a on a."userId" = s.user_id
      and a."providerId" = 'credential'
      and a."accountId" = s.user_id
      and a.password is not null
    where s.active = true
  `;
  const [config] = await sql<{ id: number }>`
    select id from admin_auth_config where id = 1
  `;
  return {
    ready: ready > 0,
    recoveryReady: Boolean(config),
    setupHint: bootstrap,
  };
});

export const submitStaffAccessRequest = createServerFn({ method: "POST" })
  .validator((input: Record<string, unknown>) => input)
  .handler(async ({ data }) => {
    const name = typeof data.name === "string" ? data.name : "";
    const email = typeof data.email === "string" ? data.email : "";
    const password = typeof data.password === "string" ? data.password : "";
    const reason = typeof data.reason === "string" ? data.reason : "";
    const { getRequest } = await import("@tanstack/react-start/server");
    const { assertSameSiteRequest } = await import("@/lib/auth/isolation.server");
    assertSameSiteRequest();
    const request = getRequest();
    const remoteAddress = (
      request?.headers.get("x-forwarded-for")?.split(",", 1)[0]?.trim() ||
      request?.headers.get("x-real-ip")?.trim() ||
      ""
    ).slice(0, 128);
    const sql = await db();
    const { submitStaffAccessRequest: submit } = await import("./access-request.server");
    return submit(sql, { name, email, password, reason, remoteAddress });
  });

export const createStaffUser = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: Record<string, unknown>) => input)
  .handler(async ({ context, data }) => {
    const { sql } = await allow(context.userId, "team");
    const name = typeof data.name === "string" ? data.name.trim() : "";
    const email = typeof data.email === "string" ? data.email.trim().toLowerCase() : "";
    const password = typeof data.password === "string" ? data.password : "";
    const role = typeof data.role === "string" ? data.role : "";
    if (name.length < 2 || name.length > 120) {
      return { ok: false as const, error: "Enter a name between 2 and 120 characters." };
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 160) {
      return { ok: false as const, error: "Enter a valid email address." };
    }
    if (password.length < 12 || password.length > 128) {
      return { ok: false as const, error: "Use a password between 12 and 128 characters." };
    }
    if (!roles.includes(role as Role)) {
      return { ok: false as const, error: "Choose a valid staff role." };
    }

    let [user] = await sql<{ id: string }>`
      select id from "user" where lower(email) = ${email} limit 1
    `;
    if (!user) {
      const { randomUUID } = await import("node:crypto");
      const id = randomUUID();
      await sql`
        insert into "user" (id, name, email, "emailVerified", "createdAt", "updatedAt")
        values (${id}, ${name}, ${email}, true, now(), now())
        on conflict (email) do nothing
      `;
      [user] = await sql<{ id: string }>`
        select id from "user" where lower(email) = ${email} limit 1
      `;
    }
    if (!user) throw new Error("Could not create the staff account.");
    const [existingStaff] = await sql<{ user_id: string }>`
      select user_id from staff where user_id = ${user.id}
    `;
    if (existingStaff) {
      return { ok: false as const, error: "This account already has a staff role." };
    }

    const { setCredentialPassword } = await import("@/lib/auth/password.server");
    await setCredentialPassword(sql, user.id, password);
    await sql`
      insert into staff (user_id, role, active) values (${user.id}, ${role}, true)
    `;
    await sql`
      update staff_access_requests
      set status = 'verified', reviewed_by = ${context.userId},
        reviewed_at = now(), updated_at = now()
      where user_id = ${user.id} and status = 'pending'
    `;
    await audit(sql, context.userId, "create", "staff", user.id, `${role} ${email}`);
    return { ok: true as const };
  });

export const resetPasswordWithPin = createServerFn({ method: "POST" })
  .validator((input: Record<string, unknown>) => input)
  .handler(async ({ data }) => {
    const email = typeof data.email === "string" ? data.email.trim().toLowerCase() : "";
    const pin = typeof data.pin === "string" ? data.pin.trim() : "";
    const password = typeof data.newPassword === "string" ? data.newPassword : "";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 160) {
      return { ok: false as const, error: "Enter a valid email address." };
    }
    if (!/^\d{6}$/.test(pin)) {
      return { ok: false as const, error: "Enter the six-digit recovery PIN." };
    }
    if (password.length < 12 || password.length > 128) {
      return { ok: false as const, error: "Use a password between 12 and 128 characters." };
    }

    const sql = await db();
    const { isLocked, recordFailure, clearFailures } = await import("@/lib/auth/lockout");
    if (await isLocked(sql, "recovery", "global")) {
      return { ok: false as const, error: "Recovery is temporarily locked. Try again in 15 minutes." };
    }
    const [config] = await sql<{ recovery_pin_hash: string }>`
      select recovery_pin_hash from admin_auth_config where id = 1
    `;
    if (!config) {
      return { ok: false as const, error: "Password recovery is not configured. Contact the site owner." };
    }
    const { verifyPassword } = await import("better-auth/crypto");
    if (!await verifyPassword({ hash: config.recovery_pin_hash, password: pin })) {
      const state = await recordFailure(sql, "recovery", "global");
      return {
        ok: false as const,
        error: state.locked
          ? "Recovery is temporarily locked. Try again in 15 minutes."
          : "The recovery details are incorrect.",
      };
    }

    await clearFailures(sql, "recovery", "global");
    const [user] = await sql<{ id: string }>`
      select u.id from "user" u
      join staff s on s.user_id = u.id
      where lower(u.email) = ${email} and s.active = true
      limit 1
    `;
    if (user) {
      const { setCredentialPassword } = await import("@/lib/auth/password.server");
      await setCredentialPassword(sql, user.id, password);
      await audit(sql, user.id, "password-reset", "staff", user.id, "Recovery PIN");
    }
    return { ok: true as const };
  });

export const changeRecoveryPin = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: Record<string, unknown>) => input)
  .handler(async ({ context, data }) => {
    const { sql } = await allow(context.userId, "team");
    const pin = typeof data.pin === "string" ? data.pin.trim() : "";
    if (!/^\d{6}$/.test(pin)) {
      return { ok: false as const, error: "The recovery PIN must contain exactly six digits." };
    }
    const { hashPassword } = await import("better-auth/crypto");
    const hash = await hashPassword(pin);
    await sql`
      insert into admin_auth_config (id, recovery_pin_hash, bootstrap_completed, updated_at)
      values (1, ${hash}, true, now())
      on conflict (id) do update set
        recovery_pin_hash = excluded.recovery_pin_hash,
        bootstrap_completed = true,
        updated_at = now()
    `;
    await audit(sql, context.userId, "rotate", "recovery-pin", "1");
    return { ok: true as const };
  });

const filtersOf = (input: unknown) => {
  const raw = (input ?? {}) as Record<string, unknown>;
  const str = (key: string, max: number) =>
    typeof raw[key] === "string" ? raw[key].trim().slice(0, max) : "";
  const page = Math.max(1, Number(raw.page) || 1);
  const status = str("status", 20);
  return {
    q: str("q", 80),
    status: enquiryStatuses.includes(status as (typeof enquiryStatuses)[number]) ? status : "",
    service: str("service", 80),
    customerType: str("customerType", 40),
    from: /^\d{4}-\d{2}-\d{2}$/.test(str("from", 10)) ? str("from", 10) : "",
    to: /^\d{4}-\d{2}-\d{2}$/.test(str("to", 10)) ? str("to", 10) : "",
    page,
  };
};

function enquiryFilter(data: ReturnType<typeof filtersOf>) {
  const like = `%${data.q.replace(/[%_\\]/g, "\\$&")}%`;
  return { data, like };
}

export const listEnquiries = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator(filtersOf)
  .handler(async ({ context, data }) => {
    const { sql } = await allow(context.userId, "enquiry");
    const { like } = enquiryFilter(data);
    const rows = await sql<{
      id: number;
      reference: string;
      full_name: string;
      mobile: string;
      email: string;
      customer_type: string;
      service_label: string;
      state: string;
      city: string;
      contact_method: string;
      status: string;
      source: string;
      created_label: string;
    }>`
      select id, reference, full_name, mobile, email, customer_type, service_label, state, city,
        contact_method, status, source, to_char(created_at, 'YYYY-MM-DD HH24:MI') as created_label
      from enquiries
      where (${data.status} = '' or status = ${data.status})
        and (${data.service} = '' or service_slug = ${data.service})
        and (${data.customerType} = '' or customer_type = ${data.customerType})
        and (cast(${data.from || null} as date) is null or created_at::date >= cast(${data.from || null} as date))
        and (cast(${data.to || null} as date) is null or created_at::date <= cast(${data.to || null} as date))
        and (
          ${data.q} = ''
          or full_name ilike ${like} escape '\\'
          or mobile ilike ${like} escape '\\'
          or reference ilike ${like} escape '\\'
          or city ilike ${like} escape '\\'
        )
      order by id desc
      limit 20 offset ${(data.page - 1) * 20}
    `;
    const [{ n }] = await sql<{ n: number }>`
      select count(*)::int as n from enquiries
      where (${data.status} = '' or status = ${data.status})
        and (${data.service} = '' or service_slug = ${data.service})
        and (${data.customerType} = '' or customer_type = ${data.customerType})
        and (cast(${data.from || null} as date) is null or created_at::date >= cast(${data.from || null} as date))
        and (cast(${data.to || null} as date) is null or created_at::date <= cast(${data.to || null} as date))
        and (
          ${data.q} = ''
          or full_name ilike ${like} escape '\\'
          or mobile ilike ${like} escape '\\'
          or reference ilike ${like} escape '\\'
          or city ilike ${like} escape '\\'
        )
    `;
    return { rows, total: n, page: data.page };
  });

export const getEnquiry = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((id: number) => Number(id))
  .handler(async ({ context, data: id }) => {
    const { sql } = await allow(context.userId, "enquiry");
    const [row] = await sql<AdminEnquiry>`
      select id, reference, full_name, mobile, email, customer_type, service_slug, service_label,
        state, city, contact_method, message, source, utm_source, utm_medium, utm_campaign,
        utm_content, utm_term, status,
        to_char(created_at, 'YYYY-MM-DD HH24:MI') as created_label
      from enquiries where id = ${id}
    `;
    if (!row) return null;
    const notes = await sql<{
      id: number;
      body: string;
      author: string;
      created_label: string;
    }>`
      select n.id, n.body, coalesce(u.name, 'Staff') as author,
        to_char(n.created_at, 'YYYY-MM-DD HH24:MI') as created_label
      from enquiry_notes n
      left join "user" u on u.id = n.author_user_id
      where n.enquiry_id = ${id}
      order by n.id
    `;
    const history = await sql<{
      id: number;
      from_status: string;
      to_status: string;
      created_label: string;
    }>`
      select id, from_status, to_status, to_char(created_at, 'YYYY-MM-DD HH24:MI') as created_label
      from enquiry_status_history where enquiry_id = ${id} order by id
    `;
    return { enquiry: row, notes, history };
  });

export const updateEnquiryStatus = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { id: number; status: string }) => input)
  .handler(async ({ context, data }) => {
    if (!enquiryStatuses.includes(data.status as (typeof enquiryStatuses)[number])) {
      return { ok: false as const, error: "Unknown status." };
    }
    const { sql } = await allow(context.userId, "enquiry");
    const [current] = await sql<{ status: string }>`select status from enquiries where id = ${data.id}`;
    if (!current) return { ok: false as const, error: "Enquiry not found." };
    if (current.status === data.status) return { ok: true as const };
    await sql`
      update enquiries set status = ${data.status}, updated_at = now() where id = ${data.id}
    `;
    await sql`
      insert into enquiry_status_history (enquiry_id, from_status, to_status, actor_user_id)
      values (${data.id}, ${current.status}, ${data.status}, ${context.userId})
    `;
    await audit(sql, context.userId, "status", "enquiry", String(data.id), `${current.status} -> ${data.status}`);
    return { ok: true as const };
  });

export const addEnquiryNote = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { id: number; body: string }) => ({
    id: Number(input?.id),
    body: String(input?.body ?? "").trim().slice(0, 2000),
  }))
  .handler(async ({ context, data }) => {
    if (!data.body) return { ok: false as const, error: "Write a note first." };
    const { sql } = await allow(context.userId, "enquiry");
    await sql`
      insert into enquiry_notes (enquiry_id, author_user_id, body)
      values (${data.id}, ${context.userId}, ${data.body})
    `;
    await audit(sql, context.userId, "note", "enquiry", String(data.id));
    return { ok: true as const };
  });

export const deleteEnquiry = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((id: number) => Number(id))
  .handler(async ({ context, data: id }) => {
    const { sql } = await allow(context.userId, "delete");
    await sql`delete from enquiries where id = ${id}`;
    await audit(sql, context.userId, "delete", "enquiry", String(id));
    return { ok: true as const };
  });

export const exportEnquiries = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator(filtersOf)
  .handler(async ({ context, data }) => {
    const { sql } = await allow(context.userId, "enquiry");
    const like = `%${data.q.replace(/[%_\\]/g, "\\$&")}%`;
    const rows = await sql<{
      reference: string;
      created_label: string;
      full_name: string;
      mobile: string;
      email: string;
      customer_type: string;
      service_label: string;
      state: string;
      city: string;
      contact_method: string;
      status: string;
      source: string;
      message: string;
    }>`
      select reference, to_char(created_at, 'YYYY-MM-DD HH24:MI') as created_label,
        full_name, mobile, email, customer_type, service_label, state, city,
        contact_method, status, source, message
      from enquiries
      where (${data.status} = '' or status = ${data.status})
        and (${data.service} = '' or service_slug = ${data.service})
        and (${data.customerType} = '' or customer_type = ${data.customerType})
        and (cast(${data.from || null} as date) is null or created_at::date >= cast(${data.from || null} as date))
        and (cast(${data.to || null} as date) is null or created_at::date <= cast(${data.to || null} as date))
        and (
          ${data.q} = ''
          or full_name ilike ${like} escape '\\'
          or mobile ilike ${like} escape '\\'
          or reference ilike ${like} escape '\\'
        )
      order by id desc
      limit 5000
    `;
    const header = [
      "reference",
      "created",
      "name",
      "mobile",
      "email",
      "customer_type",
      "service",
      "state",
      "city",
      "contact_method",
      "status",
      "source",
      "message",
    ];
    const lines = rows.map((row) =>
      [
        row.reference,
        row.created_label,
        row.full_name,
        row.mobile,
        row.email,
        row.customer_type,
        row.service_label,
        row.state,
        row.city,
        row.contact_method,
        row.status,
        row.source,
        row.message,
      ]
        .map((cell) => csvCell(String(cell ?? "")))
        .join(","),
    );
    await audit(sql, context.userId, "export", "enquiry", "", `${rows.length} rows`);
    return { ok: true as const, csv: [header.join(","), ...lines].join("\n") };
  });

export const getDashboard = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const ctx = await staffOf(context.userId);
    if (!ctx.staff?.active) throw new Error("You do not have permission for this action.");
    const { sql } = ctx;
    const counts = await sql<{ status: string; n: number }>`
      select status, count(*)::int as n from enquiries group by status
    `;
    const [{ services }] = await sql<{ services: number }>`
      select count(*)::int as services from services where published = true
    `;
    const [{ posts }] = await sql<{ posts: number }>`
      select count(*)::int as posts from blog_posts where status = 'published'
    `;
    const trend = await sql<{ day: string; count: number }>`
      select to_char(d::date, 'DD Mon') as day, count(e.id)::int as count
      from generate_series(current_date - 13, current_date, interval '1 day') as d
      left join enquiries e on e.created_at::date = d::date and e.status <> 'spam'
      group by d::date
      order by d::date
    `;
    const recent = can(ctx.staff.role, "enquiry")
      ? await sql<{
          id: number;
          reference: string;
          full_name: string;
          service_label: string;
          status: string;
          created_label: string;
        }>`
          select id, reference, full_name, service_label, status,
            to_char(created_at, 'DD Mon HH24:MI') as created_label
          from enquiries order by id desc limit 6
        `
      : [];
    const outbox = await sql<{
      id: number;
      reference: string;
      detail: string;
      created_label: string;
    }>`
      select id, reference, detail, to_char(created_at, 'DD Mon HH24:MI') as created_label
      from notification_outbox order by id desc limit 5
    `;
    const byStatus: Record<string, number> = {};
    for (const status of enquiryStatuses) byStatus[status] = 0;
    for (const row of counts) byStatus[row.status] = row.n;
    const total = Object.values(byStatus).reduce((sum, n) => sum + n, 0);
    return {
      role: ctx.staff.role,
      total,
      byStatus,
      services,
      posts,
      trend,
      recent,
      outbox,
    };
  });

type PointInput = { title: string; body: string };
type FaqInput = { question: string; answer: string };

const cleanPoints = (value: unknown): PointInput[] =>
  Array.isArray(value)
    ? value
        .map((item) => {
          const row = item as PointInput;
          return {
            title: String(row?.title ?? "").trim().slice(0, 160),
            body: String(row?.body ?? "").trim().slice(0, 800),
          };
        })
        .filter((item) => item.title)
        .slice(0, 12)
    : [];

export const listAdminServices = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const { sql } = await allow(context.userId, "content");
    return sql<{
      id: number;
      slug: string;
      title: string;
      published: boolean;
      featured: boolean;
      sort: number;
    }>`
      select id, slug, title, published, featured, sort
      from services order by sort, id
    `;
  });

export const getAdminService = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((id: number) => Number(id))
  .handler(async ({ context, data: id }) => {
    const { sql } = await allow(context.userId, "content");
    const [row] = await sql<SerializableRow>`
      select id, slug, title, icon, summary, body, eligibility, disclaimer,
        seo_title, seo_description, published, featured, sort
      from services where id = ${id}
    `;
    if (!row) return null;
    const benefits = await sql<PointInput>`
      select title, body from service_points where service_id = ${id} and kind = 'benefit' order by sort
    `;
    const steps = await sql<PointInput>`
      select title, body from service_points where service_id = ${id} and kind = 'step' order by sort
    `;
    const faqs = await sql<FaqInput>`
      select question, answer from service_faqs where service_id = ${id} order by sort
    `;
    return { service: row, benefits, steps, faqs };
  });

export const saveService = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: Record<string, unknown>) => input)
  .handler(async ({ context, data }) => {
    const { sql } = await allow(context.userId, "content");
    const title = String(data.title ?? "").trim().slice(0, 160);
    if (title.length < 3) return { ok: false as const, error: "Title is required." };
    const slug = slugify(String(data.slug || title));
    if (!slug) return { ok: false as const, error: "Slug is required." };
    const payload = {
      title,
      slug,
      icon: String(data.icon ?? "Users").trim().slice(0, 40) || "Users",
      summary: String(data.summary ?? "").trim().slice(0, 400),
      body: String(data.body ?? "").trim().slice(0, 12000),
      eligibility: String(data.eligibility ?? "").trim().slice(0, 1000),
      disclaimer: String(data.disclaimer ?? "").trim().slice(0, 1000),
      seoTitle: String(data.seoTitle ?? title).trim().slice(0, 160),
      seoDescription: String(data.seoDescription ?? "").trim().slice(0, 300),
      published: Boolean(data.published),
      featured: Boolean(data.featured),
    };
    if (!payload.summary || !payload.body) return { ok: false as const, error: "Summary and description are required." };
    const id = Number(data.id) || 0;
    let serviceId = id;
    try {
      if (id) {
        await sql`
          update services set slug = ${payload.slug}, title = ${payload.title}, icon = ${payload.icon},
            summary = ${payload.summary}, body = ${payload.body}, eligibility = ${payload.eligibility},
            disclaimer = ${payload.disclaimer}, seo_title = ${payload.seoTitle},
            seo_description = ${payload.seoDescription}, published = ${payload.published},
            featured = ${payload.featured}, updated_at = now()
          where id = ${id}
        `;
      } else {
        const [{ sort }] = await sql<{ sort: number }>`select coalesce(max(sort), 0)::int as sort from services`;
        const inserted = await sql<{ id: number }>`
          insert into services (
            slug, title, icon, summary, body, eligibility, disclaimer, seo_title, seo_description,
            published, featured, sort
          ) values (
            ${payload.slug}, ${payload.title}, ${payload.icon}, ${payload.summary}, ${payload.body},
            ${payload.eligibility}, ${payload.disclaimer}, ${payload.seoTitle}, ${payload.seoDescription},
            ${payload.published}, ${payload.featured}, ${sort + 10}
          ) returning id
        `;
        serviceId = inserted[0]?.id ?? 0;
      }
    } catch (error) {
      if (isUniqueError(error)) return { ok: false as const, error: "That slug is already used." };
      throw error;
    }
    await sql`delete from service_points where service_id = ${serviceId}`;
    await sql`delete from service_faqs where service_id = ${serviceId}`;
    const benefits = cleanPoints(data.benefits);
    const steps = cleanPoints(data.steps);
    for (const [index, point] of benefits.entries()) {
      await sql`
        insert into service_points (service_id, kind, sort, title, body)
        values (${serviceId}, 'benefit', ${(index + 1) * 10}, ${point.title}, ${point.body})
      `;
    }
    for (const [index, point] of steps.entries()) {
      await sql`
        insert into service_points (service_id, kind, sort, title, body)
        values (${serviceId}, 'step', ${(index + 1) * 10}, ${point.title}, ${point.body})
      `;
    }
    const faqs = Array.isArray(data.faqs)
      ? (data.faqs as FaqInput[])
          .map((faq) => ({
            question: String(faq?.question ?? "").trim().slice(0, 240),
            answer: String(faq?.answer ?? "").trim().slice(0, 2000),
          }))
          .filter((faq) => faq.question && faq.answer)
          .slice(0, 12)
      : [];
    for (const [index, faq] of faqs.entries()) {
      await sql`
        insert into service_faqs (service_id, sort, question, answer)
        values (${serviceId}, ${(index + 1) * 10}, ${faq.question}, ${faq.answer})
      `;
    }
    await audit(sql, context.userId, id ? "update" : "create", "service", String(serviceId), payload.slug);
    return { ok: true as const, id: serviceId };
  });

export const deleteService = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((id: number) => Number(id))
  .handler(async ({ context, data: id }) => {
    const { sql } = await allow(context.userId, "content");
    await sql`delete from services where id = ${id}`;
    await audit(sql, context.userId, "delete", "service", String(id));
    return { ok: true as const };
  });

export const moveService = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { id: number; direction: "up" | "down" }) => input)
  .handler(async ({ context, data }) => {
    const { sql } = await allow(context.userId, "content");
    const rows = await sql<{ id: number }>`select id from services order by sort, id`;
    const index = rows.findIndex((row) => row.id === Number(data.id));
    const swap = data.direction === "up" ? index - 1 : index + 1;
    if (index < 0 || swap < 0 || swap >= rows.length) return { ok: true as const };
    const next = rows.slice();
    const [item] = next.splice(index, 1);
    next.splice(swap, 0, item);
    for (const [order, row] of next.entries()) {
      await sql`update services set sort = ${order * 10} where id = ${row.id}`;
    }
    return { ok: true as const };
  });

export const listAdminPosts = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const { sql } = await allow(context.userId, "content");
    return sql<{
      id: number;
      slug: string;
      title: string;
      category: string;
      status: string;
      updated_label: string;
    }>`
      select id, slug, title, category, status, to_char(updated_at, 'DD Mon YYYY') as updated_label
      from blog_posts order by updated_at desc
    `;
  });

export const getAdminPost = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((id: number) => Number(id))
  .handler(async ({ context, data: id }) => {
    const { sql } = await allow(context.userId, "content");
    const [row] = await sql<SerializableRow>`
      select id, slug, title, excerpt, body, category, tags, status, seo_title, seo_description
      from blog_posts where id = ${id}
    `;
    return row ?? null;
  });

export const savePost = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: Record<string, unknown>) => input)
  .handler(async ({ context, data }) => {
    const { sql } = await allow(context.userId, "content");
    const title = String(data.title ?? "").trim().slice(0, 180);
    const body = String(data.body ?? "").trim().slice(0, 30000);
    if (title.length < 3 || body.length < 20) return { ok: false as const, error: "Title and article body are required." };
    const slug = slugify(String(data.slug || title));
    const status = data.status === "published" ? "published" : "draft";
    const fields = {
      title,
      slug,
      excerpt: String(data.excerpt ?? "").trim().slice(0, 400),
      body,
      category: String(data.category ?? "General").trim().slice(0, 40) || "General",
      tags: String(data.tags ?? "").trim().slice(0, 200),
      status,
      seoTitle: String(data.seoTitle ?? title).trim().slice(0, 180),
      seoDescription: String(data.seoDescription ?? "").trim().slice(0, 300),
    };
    const id = Number(data.id) || 0;
    try {
      if (id) {
        await sql`
          update blog_posts set slug = ${fields.slug}, title = ${fields.title}, excerpt = ${fields.excerpt},
            body = ${fields.body}, category = ${fields.category}, tags = ${fields.tags}, status = ${fields.status},
            seo_title = ${fields.seoTitle}, seo_description = ${fields.seoDescription},
            published_at = case
              when ${fields.status} = 'published' then coalesce(published_at, now())
              else published_at
            end,
            updated_at = now()
          where id = ${id}
        `;
        await audit(sql, context.userId, "update", "post", String(id), fields.slug);
        return { ok: true as const, id };
      }
      const inserted = await sql<{ id: number }>`
        insert into blog_posts (
          slug, title, excerpt, body, category, tags, status, seo_title, seo_description, published_at
        ) values (
          ${fields.slug}, ${fields.title}, ${fields.excerpt}, ${fields.body}, ${fields.category},
          ${fields.tags}, ${fields.status}, ${fields.seoTitle}, ${fields.seoDescription},
          case when ${fields.status} = 'published' then now() else null end
        ) returning id
      `;
      const newId = inserted[0]?.id ?? 0;
      await audit(sql, context.userId, "create", "post", String(newId), fields.slug);
      return { ok: true as const, id: newId };
    } catch (error) {
      if (isUniqueError(error)) return { ok: false as const, error: "That slug is already used." };
      throw error;
    }
  });

export const deletePost = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((id: number) => Number(id))
  .handler(async ({ context, data: id }) => {
    const { sql } = await allow(context.userId, "content");
    await sql`delete from blog_posts where id = ${id}`;
    await audit(sql, context.userId, "delete", "post", String(id));
    return { ok: true as const };
  });

export const listTestimonials = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const { sql } = await allow(context.userId, "content");
    return sql<{
      id: number;
      name: string;
      role: string;
      quote: string;
      status: string;
      published: boolean;
      created_label: string;
    }>`
      select id, name, role, quote, status, published,
        to_char(created_at, 'DD Mon YYYY') as created_label
      from testimonials order by id desc
    `;
  });

export const saveTestimonial = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: Record<string, unknown>) => input)
  .handler(async ({ context, data }) => {
    const { sql } = await allow(context.userId, "content");
    const name = String(data.name ?? "").trim().slice(0, 80);
    const role = String(data.role ?? "").trim().slice(0, 80);
    const quote = String(data.quote ?? "").trim().slice(0, 800);
    const status = ["pending", "approved", "rejected"].includes(String(data.status))
      ? String(data.status)
      : "pending";
    const published = Boolean(data.published) && status === "approved";
    if (name.length < 2 || quote.length < 8) return { ok: false as const, error: "Name and quote are required." };
    const id = Number(data.id) || 0;
    if (id) {
      await sql`
        update testimonials set name = ${name}, role = ${role}, quote = ${quote},
          status = ${status}, published = ${published}, updated_at = now()
        where id = ${id}
      `;
    } else {
      await sql`
        insert into testimonials (name, role, quote, status, published)
        values (${name}, ${role}, ${quote}, ${status}, ${published})
      `;
    }
    await audit(sql, context.userId, "save", "testimonial", String(id || name));
    return { ok: true as const };
  });

export const deleteTestimonial = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((id: number) => Number(id))
  .handler(async ({ context, data: id }) => {
    const { sql } = await allow(context.userId, "content");
    await sql`delete from testimonials where id = ${id}`;
    return { ok: true as const };
  });

export const listAdminFaqs = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const { sql } = await allow(context.userId, "content");
    return sql<{
      id: number;
      category: string;
      question: string;
      answer: string;
      sort: number;
      published: boolean;
    }>`select id, category, question, answer, sort, published from faqs order by sort, id`;
  });

export const saveFaq = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: Record<string, unknown>) => input)
  .handler(async ({ context, data }) => {
    const { sql } = await allow(context.userId, "content");
    const category = String(data.category ?? "").trim().slice(0, 60);
    const question = String(data.question ?? "").trim().slice(0, 240);
    const answer = String(data.answer ?? "").trim().slice(0, 2000);
    const sort = Number(data.sort) || 0;
    const published = Boolean(data.published);
    if (!category || question.length < 5 || answer.length < 5) {
      return { ok: false as const, error: "Category, question, and answer are required." };
    }
    const id = Number(data.id) || 0;
    if (id) {
      await sql`
        update faqs set category = ${category}, question = ${question}, answer = ${answer},
          sort = ${sort}, published = ${published}, updated_at = now()
        where id = ${id}
      `;
    } else {
      await sql`
        insert into faqs (category, question, answer, sort, published)
        values (${category}, ${question}, ${answer}, ${sort}, ${published})
      `;
    }
    await audit(sql, context.userId, "save", "faq", String(id || question.slice(0, 40)));
    return { ok: true as const };
  });

export const deleteFaq = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((id: number) => Number(id))
  .handler(async ({ context, data: id }) => {
    const { sql } = await allow(context.userId, "content");
    await sql`delete from faqs where id = ${id}`;
    return { ok: true as const };
  });

const clip = (value: unknown, max: number) => String(value ?? "").trim().slice(0, max);

export const saveSettings = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: Settings) => input)
  .handler(async ({ context, data }) => {
    const { sql } = await allow(context.userId, "content");
    const brandName = clip(data.brandName, 80);
    const heroHeading = clip(data.heroHeading, 180);
    if (brandName.length < 2 || heroHeading.length < 8) {
      return { ok: false as const, error: "Brand name and hero heading are required." };
    }
    const phone = clip(data.phone, 20);
    const whatsapp = clip(data.whatsapp, 20).replace(/[^\d]/g, "");
    const email = clip(data.email, 160);
    if (phone && !/^[+\d][\d\s()-]{7,18}$/.test(phone)) {
      return { ok: false as const, error: "Phone number looks invalid. Leave it blank until you have the real number." };
    }
    if (whatsapp && (whatsapp.length < 10 || whatsapp.length > 15)) {
      return { ok: false as const, error: "WhatsApp number should be 10 to 15 digits, with country code." };
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return { ok: false as const, error: "Email address looks invalid." };
    }
    const gaId = clip(data.gaId, 24);
    if (gaId && !/^(G-[A-Z0-9]+|GTM-[A-Z0-9]+)$/.test(gaId)) {
      return { ok: false as const, error: "Analytics ID should look like G-XXXX or GTM-XXXX, or be left blank." };
    }
    const httpsFields = [
      "facebook",
      "linkedin",
      "youtube",
      "instagram",
      "publicUrl",
      "founderLinkedin",
      "founderFacebook",
      "founderYoutube",
      "founderInstagram",
    ] as const;
    for (const key of httpsFields) {
      const url = clip(data[key], 300);
      if (url && !/^https:\/\/[^\s]+$/.test(url)) {
        return { ok: false as const, error: `${key} must be an https link or be left blank.` };
      }
    }
    const founderPhoto = clip(data.founderPhoto, 4 * 1024 * 1024);
    if (
      founderPhoto &&
      !/^https:\/\/[^\s]+$/.test(founderPhoto) &&
      !/^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(founderPhoto)
    ) {
      return { ok: false as const, error: "Founder photo must be an uploaded JPG, PNG, WebP, or an HTTPS link." };
    }
    await sql`
      update site_settings set
        brand_name = ${brandName},
        tagline = ${clip(data.tagline, 80)},
        topbar_label = ${clip(data.topbarLabel, 160)},
        founder_name = ${clip(data.founderName, 80)},
        founder_role = ${clip(data.founderRole, 80)},
        founder_bio = ${clip(data.founderBio, 2000)},
        founder_photo = ${founderPhoto},
        founder_linkedin = ${clip(data.founderLinkedin, 300)},
        founder_facebook = ${clip(data.founderFacebook, 300)},
        founder_youtube = ${clip(data.founderYoutube, 300)},
        founder_instagram = ${clip(data.founderInstagram, 300)},
        about_heading = ${clip(data.aboutHeading, 160)},
        about_body = ${clip(data.aboutBody, 3000)},
        mission = ${clip(data.mission, 800)},
        vision = ${clip(data.vision, 800)},
        values_text = ${clip(data.valuesText, 1500)},
        approach = ${clip(data.approach, 1500)},
        why_connect = ${clip(data.whyConnect, 1500)},
        why_points = ${clip(data.whyPoints, 1500)},
        process_json = ${clip(data.processJson, 4000)},
        phone = ${phone},
        whatsapp = ${whatsapp},
        email = ${email},
        address = ${clip(data.address, 300)},
        map_query = ${clip(data.mapQuery, 200)},
        hours = ${clip(data.hours, 200)},
        facebook = ${clip(data.facebook, 300)},
        linkedin = ${clip(data.linkedin, 300)},
        youtube = ${clip(data.youtube, 300)},
        instagram = ${clip(data.instagram, 300)},
        footer_blurb = ${clip(data.footerBlurb, 300)},
        hero_kicker = ${clip(data.heroKicker, 80)},
        hero_heading = ${heroHeading},
        hero_sub = ${clip(data.heroSub, 400)},
        cta_primary = ${clip(data.ctaPrimary, 40)},
        cta_secondary = ${clip(data.ctaSecondary, 40)},
        banner_title = ${clip(data.bannerTitle, 80)},
        banner_body = ${clip(data.bannerBody, 240)},
        seo_title = ${clip(data.seoTitle, 180)},
        seo_description = ${clip(data.seoDescription, 300)},
        public_url = ${clip(data.publicUrl, 300)},
        ga_id = ${gaId},
        gsc_verification = ${clip(data.gscVerification, 80)},
        whatsapp_message = ${clip(data.whatsappMessage, 300)},
        updated_at = now()
      where id = 1
    `;
    await audit(sql, context.userId, "update", "settings", "1");
    return { ok: true as const };
  });

export const getSettingsAdmin = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const { sql } = await allow(context.userId, "content");
    const [row] = await sql<SerializableRow>`select * from site_settings where id = 1`;
    if (!row) throw new Error("Settings are missing.");
    return mapSettings(row);
  });

export const listAudiences = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const { sql } = await allow(context.userId, "content");
    return sql<{
      slug: string;
      title: string;
      summary: string;
      body: string;
      points: string;
      sort: number;
    }>`select slug, title, summary, body, points, sort from audiences order by sort`;
  });

export const saveAudience = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: Record<string, unknown>) => input)
  .handler(async ({ context, data }) => {
    const { sql } = await allow(context.userId, "content");
    const slug = slugify(String(data.slug ?? ""));
    if (!slug) return { ok: false as const, error: "Slug is required." };
    await sql`
      update audiences set
        title = ${clip(data.title, 80)},
        summary = ${clip(data.summary, 300)},
        body = ${clip(data.body, 2000)},
        points = ${clip(data.points, 1000)}
      where slug = ${slug}
    `;
    await audit(sql, context.userId, "update", "audience", slug);
    return { ok: true as const };
  });

export const listLegalAdmin = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const { sql } = await allow(context.userId, "content");
    return sql<{
      slug: string;
      title: string;
      body: string;
      needs_review: boolean;
    }>`select slug, title, body, needs_review from legal_pages order by slug`;
  });

export const saveLegal = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { slug: string; title: string; body: string; needsReview: boolean }) => input)
  .handler(async ({ context, data }) => {
    const { sql } = await allow(context.userId, "content");
    await sql`
      update legal_pages set title = ${clip(data.title, 120)}, body = ${clip(data.body, 20000)},
        needs_review = ${Boolean(data.needsReview)}, updated_at = now()
      where slug = ${clip(data.slug, 40)}
    `;
    await audit(sql, context.userId, "update", "legal", data.slug);
    return { ok: true as const };
  });

export const listTeam = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const { sql } = await allow(context.userId, "team");
    return sql<{
      id: string;
      name: string;
      email: string;
      role: Role | null;
      active: boolean | null;
      request_status: "pending" | "verified" | "rejected" | null;
    }>`
      select u.id, u.name, u.email, s.role, s.active, r.status as request_status
      from "user" u
      left join staff s on s.user_id = u.id
      left join staff_access_requests r on r.user_id = u.id
      where s.user_id is not null or r.status = 'verified'
      order by u."createdAt" desc
    `;
  });

export const listAccessRequests = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const { sql } = await allow(context.userId, "access_review");
    return sql<{
      id: string;
      name: string;
      email: string;
      reason: string;
      requested_at: string;
    }>`
      select u.id, u.name, u.email, r.reason,
        to_char(r.requested_at, 'DD Mon YYYY HH24:MI') as requested_at
      from staff_access_requests r
      join "user" u on u.id = r.user_id
      where r.status = 'pending'
      order by r.requested_at asc
    `;
  });

export const reviewAccessRequest = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: Record<string, unknown>) => input)
  .handler(async ({ context, data }) => {
    const userId = typeof data.userId === "string" ? data.userId : "";
    const decision = data.decision === "verify" || data.decision === "reject"
      ? data.decision
      : null;
    if (!userId || !decision) {
      return { ok: false as const, error: "Choose a valid request and review decision." };
    }
    if (userId === context.userId) {
      return { ok: false as const, error: "You cannot review your own access request." };
    }
    const { sql } = await allow(context.userId, "access_review");
    const status = decision === "verify" ? "verified" : "rejected";
    const [updated] = await sql<{ user_id: string }>`
      update staff_access_requests
      set status = ${status}, reviewed_by = ${context.userId},
        reviewed_at = now(), updated_at = now()
      where user_id = ${userId} and status = 'pending'
      returning user_id
    `;
    if (!updated) {
      return { ok: false as const, error: "This request is no longer pending." };
    }
    await audit(sql, context.userId, decision, "access_request", userId);
    return { ok: true as const };
  });

export const setStaffRole = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: Record<string, unknown>) => input)
  .handler(async ({ context, data }) => {
    const { sql } = await allow(context.userId, "team");
    const userId = typeof data.userId === "string" ? data.userId : "";
    const role = typeof data.role === "string" ? data.role : "";
    if (!userId || typeof data.active !== "boolean") {
      return { ok: false as const, error: "Choose a valid account and access state." };
    }
    if (!roles.includes(role as Role)) return { ok: false as const, error: "Unknown role." };
    const [existingStaff] = await sql<{ user_id: string }>`
      select user_id from staff where user_id = ${userId}
    `;
    if (!existingStaff) {
      const { isAccessRequestVerified } = await import("./access-request.server");
      if (!(await isAccessRequestVerified(sql, userId))) {
        return { ok: false as const, error: "Verify the access request before assigning a role." };
      }
    }
    if (userId === context.userId && (role !== "super_admin" || !data.active)) {
      const [{ n }] = await sql<{ n: number }>`
        select count(*)::int as n from staff
        where role = 'super_admin' and active = true and user_id <> ${context.userId}
      `;
      if (n === 0) return { ok: false as const, error: "Keep at least one active super admin." };
    }
    await sql`
      insert into staff (user_id, role, active) values (${userId}, ${role}, ${data.active})
      on conflict (user_id) do update set role = excluded.role, active = excluded.active
    `;
    await audit(sql, context.userId, "role", "staff", userId, `${role} active=${data.active}`);
    return { ok: true as const };
  });

export const listAudit = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const { sql } = await allow(context.userId, "audit");
    return sql<{
      id: number;
      action: string;
      entity: string;
      entity_id: string;
      detail: string;
      created_label: string;
    }>`
      select id, action, entity, entity_id, detail, to_char(created_at, 'DD Mon HH24:MI') as created_label
      from audit_log order by id desc limit 40
    `;
  });
