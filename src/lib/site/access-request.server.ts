import { createHmac, randomBytes, randomUUID } from "node:crypto";
import { hashPassword, verifyPassword } from "better-auth/crypto";
import type { Sql } from "@/lib/db";
import { containsSensitive } from "./format.ts";

const REQUEST_LIMIT = 5;
const REQUEST_WINDOW_MINUTES = 15;

const globalRef = globalThis as typeof globalThis & {
  __staffAccessRequestRateKey__?: string;
};

function rateLimitKey(): string {
  const configured = process.env.BETTER_AUTH_SECRET?.trim();
  if (configured) return configured;
  globalRef.__staffAccessRequestRateKey__ ??= randomBytes(32).toString("hex");
  return globalRef.__staffAccessRequestRateKey__;
}

function subjectHash(kind: "email" | "ip", subject: string): string {
  return createHmac("sha256", rateLimitKey())
    .update(`${kind}\0${subject}`)
    .digest("hex");
}

export async function consumeAccessRequestLimit(sql: Sql, hash: string): Promise<boolean> {
  const [row] = await sql<{ allowed: boolean }>`
    insert into staff_access_request_limits (subject_hash, attempts, window_started_at, updated_at)
    values (${hash}, 1, now(), now())
    on conflict (subject_hash) do update set
      attempts = case
        when staff_access_request_limits.window_started_at <= now() - (${REQUEST_WINDOW_MINUTES} * interval '1 minute') then 1
        else staff_access_request_limits.attempts + 1
      end,
      window_started_at = case
        when staff_access_request_limits.window_started_at <= now() - (${REQUEST_WINDOW_MINUTES} * interval '1 minute') then now()
        else staff_access_request_limits.window_started_at
      end,
      updated_at = now()
    returning attempts <= ${REQUEST_LIMIT} as allowed
  `;
  return row.allowed;
}

async function requestSlotAvailable(
  sql: Sql,
  email: string,
  remoteAddress: string,
): Promise<boolean> {
  const emailHash = subjectHash("email", email);
  const emailAllowed = await consumeAccessRequestLimit(sql, emailHash);
  if (!remoteAddress) return emailAllowed;
  const ipHash = subjectHash("ip", remoteAddress);
  const ipAllowed = await consumeAccessRequestLimit(sql, ipHash);
  return emailAllowed && ipAllowed;
}

async function findExistingAccount(
  sql: Sql,
  email: string,
): Promise<{ id: string; staff: boolean; password: string | null } | null> {
  const [user] = await sql<{ id: string }>`
    select id from "user" where lower(email) = ${email} limit 1
  `;
  if (!user) return null;
  const [staff] = await sql<{ user_id: string }>`
    select user_id from staff where user_id = ${user.id}
  `;
  const [account] = await sql<{ password: string | null }>`
    select password from "account"
    where "userId" = ${user.id} and "providerId" = 'credential' and "accountId" = ${user.id}
    limit 1
  `;
  return { id: user.id, staff: Boolean(staff), password: account?.password ?? null };
}

async function createOrRefreshRequest(
  sql: Sql,
  userId: string,
  reason: string,
): Promise<void> {
  await sql`
    insert into staff_access_requests (user_id, status, reason)
    values (${userId}, 'pending', ${reason})
    on conflict (user_id) do update set
      status = 'pending',
      reason = excluded.reason,
      requested_at = now(),
      reviewed_by = null,
      reviewed_at = null,
      updated_at = now()
    where staff_access_requests.status = 'rejected'
  `;
}

export async function isAccessRequestVerified(sql: Sql, userId: string): Promise<boolean> {
  const [request] = await sql<{ status: string }>`
    select status from staff_access_requests where user_id = ${userId}
  `;
  return request?.status === "verified";
}

export async function submitStaffAccessRequest(
  sql: Sql,
  input: {
    name: string;
    email: string;
    password: string;
    reason: string;
    remoteAddress: string;
  },
): Promise<{ ok: true } | { ok: false; error: string }> {
  const name = input.name.trim();
  const email = input.email.trim().toLowerCase();
  const reason = input.reason.trim();
  if (name.length < 2 || name.length > 120) {
    return { ok: false, error: "Enter a name between 2 and 120 characters." };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 160) {
    return { ok: false, error: "Enter a valid email address." };
  }
  if (input.password.length < 12 || input.password.length > 128) {
    return { ok: false, error: "Use a password between 12 and 128 characters." };
  }
  if (reason.length < 10 || reason.length > 500) {
    return { ok: false, error: "Add a short reason between 10 and 500 characters." };
  }
  if (containsSensitive(reason)) {
    return { ok: false, error: "Do not include EPF identifiers, passwords, OTPs, or financial details." };
  }

  if (!(await requestSlotAvailable(sql, email, input.remoteAddress))) {
    return { ok: false, error: "Too many requests. Please try again in 15 minutes." };
  }

  const existing = await findExistingAccount(sql, email);
  if (existing) {
    if (!existing.password) {
      return { ok: false, error: "Could not submit the request. If you have an account, sign in first." };
    }
    const validPassword = await verifyPassword({
      hash: existing.password,
      password: input.password,
    });
    if (!validPassword) {
      return { ok: false, error: "Could not submit the request. If you have an account, sign in first." };
    }
    if (!existing.staff) {
      await createOrRefreshRequest(sql, existing.id, reason);
    }
    return { ok: true };
  }

  const id = randomUUID();
  const passwordHash = await hashPassword(input.password);
  const [created] = await sql<{ id: string }>`
    with new_user as (
      insert into "user" (id, name, email, "emailVerified", "createdAt", "updatedAt")
      values (${id}, ${name}, ${email}, false, now(), now())
      on conflict (email) do nothing
      returning id
    ),
    new_account as (
      insert into "account" (
        id, "accountId", "providerId", "userId", password, "createdAt", "updatedAt"
      )
      select ${randomUUID()}, id, 'credential', id, ${passwordHash}, now(), now()
      from new_user
      returning "userId"
    ),
    new_request as (
      insert into staff_access_requests (user_id, status, reason)
      select id, 'pending', ${reason} from new_user
      returning user_id
    )
    select id from new_user
  `;
  if (!created) {
    return { ok: false, error: "Could not submit the request. Please try again." };
  }
  return { ok: true };
}
