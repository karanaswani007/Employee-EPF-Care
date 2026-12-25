import assert from "node:assert/strict";
import { test } from "node:test";
import { PGlite } from "@electric-sql/pglite";
import { verifyPassword } from "better-auth/crypto";
import type { Sql } from "@/lib/db";
import {
  consumeAccessRequestLimit,
  isAccessRequestVerified,
  submitStaffAccessRequest,
} from "./access-request.server.ts";

async function createDb() {
  const pg = new PGlite();
  await pg.exec(`
    create table "user" (
      id text primary key, name text not null, email text not null unique,
      "emailVerified" boolean not null, "createdAt" timestamptz not null, "updatedAt" timestamptz not null
    );
    create table "account" (
      id text primary key, "accountId" text not null, "providerId" text not null,
      "userId" text not null, password text, "createdAt" timestamptz not null, "updatedAt" timestamptz not null
    );
    create table staff (user_id text primary key);
    create table staff_access_requests (
      user_id text primary key, status text not null, reason text not null,
      requested_at timestamptz not null default now(), reviewed_by text,
      reviewed_at timestamptz, updated_at timestamptz not null default now()
    );
    create table staff_access_request_limits (
      subject_hash text primary key, attempts int not null default 0,
      window_started_at timestamptz not null default now(),
      updated_at timestamptz not null default now()
    );
  `);
  const sql = (async <T>(strings: TemplateStringsArray, ...values: unknown[]) => {
    let query = strings[0];
    for (let index = 0; index < values.length; index += 1) {
      query += `$${index + 1}${strings[index + 1]}`;
    }
    return (await pg.query(query, values)).rows as T[];
  }) as Sql;
  sql.query = async <T>(query: string, values: unknown[] = []) =>
    (await pg.query(query, values)).rows as T[];
  return { pg, sql };
}

test("new access requests create a password account without staff access", async (t) => {
  const { pg, sql } = await createDb();
  t.after(() => pg.close());

  const result = await submitStaffAccessRequest(sql, {
    name: "Requesting User",
    email: "new@example.com",
    password: "request-password-123",
    reason: "I need access to help manage employee enquiries.",
    remoteAddress: "192.0.2.10",
  });
  assert.deepEqual(result, { ok: true });

  const [user] = await sql<{ id: string; emailVerified: boolean }>`
    select id, "emailVerified" from "user" where email = 'new@example.com'
  `;
  const [request] = await sql<{ status: string; reason: string }>`
    select status, reason from staff_access_requests where user_id = ${user.id}
  `;
  const [account] = await sql<{ password: string }>`
    select password from "account" where "userId" = ${user.id}
  `;
  const [staff] = await sql<{ user_id: string }>`select user_id from staff where user_id = ${user.id}`;

  assert.equal(user.emailVerified, false);
  assert.equal(request.status, "pending");
  assert.equal(request.reason, "I need access to help manage employee enquiries.");
  assert.equal(staff, undefined);
  assert.equal(await verifyPassword({ hash: account.password, password: "request-password-123" }), true);
});

test("existing account requests require its password and cannot reset it", async (t) => {
  const { pg, sql } = await createDb();
  t.after(() => pg.close());

  const input = {
    name: "Requesting User",
    email: "new@example.com",
    password: "request-password-123",
    reason: "I need access to help manage employee enquiries.",
    remoteAddress: "192.0.2.11",
  };
  assert.deepEqual(await submitStaffAccessRequest(sql, input), { ok: true });
  const wrongPassword = await submitStaffAccessRequest(sql, {
    ...input,
    password: "another-password-456",
  });
  assert.equal(wrongPassword.ok, false);

  const [account] = await sql<{ password: string }>`
    select a.password from "account" a join "user" u on u.id = a."userId"
    where u.email = ${input.email}
  `;
  assert.equal(await verifyPassword({ hash: account.password, password: input.password }), true);
  assert.equal(await verifyPassword({ hash: account.password, password: "another-password-456" }), false);
});

test("access request reasons reject sensitive details", async (t) => {
  const { pg, sql } = await createDb();
  t.after(() => pg.close());

  const result = await submitStaffAccessRequest(sql, {
    name: "Requesting User",
    email: "new@example.com",
    password: "request-password-123",
    reason: "I need help with my UAN password.",
    remoteAddress: "192.0.2.12",
  });
  assert.equal(result.ok, false);
  const [user] = await sql<{ id: string }>`select id from "user" where email = 'new@example.com'`;
  assert.equal(user, undefined);
});

test("only verified requests are eligible for super-admin role assignment", async (t) => {
  const { pg, sql } = await createDb();
  t.after(() => pg.close());

  await submitStaffAccessRequest(sql, {
    name: "Requesting User",
    email: "new@example.com",
    password: "request-password-123",
    reason: "I need access to help manage employee enquiries.",
    remoteAddress: "192.0.2.13",
  });
  const [user] = await sql<{ id: string }>`select id from "user" where email = 'new@example.com'`;
  assert.equal(await isAccessRequestVerified(sql, user.id), false);

  await sql`update staff_access_requests set status = 'verified', reviewed_at = now() where user_id = ${user.id}`;
  assert.equal(await isAccessRequestVerified(sql, user.id), true);

  await sql`update staff_access_requests set status = 'rejected' where user_id = ${user.id}`;
  assert.equal(await isAccessRequestVerified(sql, user.id), false);
});

test("access-request rate limits allow five attempts per window", async (t) => {
  const { pg, sql } = await createDb();
  t.after(() => pg.close());

  const results: boolean[] = [];
  for (let attempt = 0; attempt < 6; attempt += 1) {
    results.push(await consumeAccessRequestLimit(sql, "stable-subject"));
  }
  assert.deepEqual(results, [true, true, true, true, true, false]);
});
