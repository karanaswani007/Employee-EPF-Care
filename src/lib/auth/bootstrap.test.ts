import assert from "node:assert/strict";
import { test } from "node:test";
import { PGlite } from "@electric-sql/pglite";
import { verifyPassword } from "better-auth/crypto";
import type { Sql } from "@/lib/db";
import { bootstrapInitialAdmin } from "./bootstrap.server.ts";

test("first-run bootstrap provisions one password admin and preserves its secrets", async (t) => {
  const pg = new PGlite();
  t.after(() => pg.close());
  await pg.exec(`
    create table "user" (
      id text primary key, name text not null, email text not null unique,
      "emailVerified" boolean not null, "createdAt" timestamptz not null, "updatedAt" timestamptz not null
    );
    create table "account" (
      id text primary key, "accountId" text not null, "providerId" text not null,
      "userId" text not null, password text, "createdAt" timestamptz not null, "updatedAt" timestamptz not null
    );
    create table "session" ("userId" text not null);
    create table staff (user_id text primary key, role text not null, active boolean not null);
    create table admin_auth_config (
      id int primary key, recovery_pin_hash text not null,
      bootstrap_completed boolean not null default false, updated_at timestamptz not null default now()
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

  const original = {
    email: process.env.INITIAL_ADMIN_EMAIL,
    name: process.env.INITIAL_ADMIN_NAME,
    password: process.env.INITIAL_ADMIN_PASSWORD,
    pin: process.env.ADMIN_RECOVERY_PIN,
  };
  t.after(() => {
    if (original.email === undefined) delete process.env.INITIAL_ADMIN_EMAIL;
    else process.env.INITIAL_ADMIN_EMAIL = original.email;
    if (original.name === undefined) delete process.env.INITIAL_ADMIN_NAME;
    else process.env.INITIAL_ADMIN_NAME = original.name;
    if (original.password === undefined) delete process.env.INITIAL_ADMIN_PASSWORD;
    else process.env.INITIAL_ADMIN_PASSWORD = original.password;
    if (original.pin === undefined) delete process.env.ADMIN_RECOVERY_PIN;
    else process.env.ADMIN_RECOVERY_PIN = original.pin;
  });
  process.env.INITIAL_ADMIN_EMAIL = "owner@example.com";
  process.env.INITIAL_ADMIN_NAME = "Workspace Owner";
  process.env.INITIAL_ADMIN_PASSWORD = "first-run-password-123";
  process.env.ADMIN_RECOVERY_PIN = "482915";

  assert.equal(await bootstrapInitialAdmin(sql), "ready");
  const [user] = await sql<{ id: string }>`select id from "user" where email = 'owner@example.com'`;
  const [account] = await sql<{ password: string }>`
    select password from "account" where "userId" = ${user.id} and "providerId" = 'credential'
  `;
  const [staff] = await sql<{ role: string; active: boolean }>`
    select role, active from staff where user_id = ${user.id}
  `;
  const [config] = await sql<{ recovery_pin_hash: string; bootstrap_completed: boolean }>`
    select recovery_pin_hash, bootstrap_completed from admin_auth_config where id = 1
  `;
  assert.equal(staff.role, "super_admin");
  assert.equal(staff.active, true);
  assert.equal(config.bootstrap_completed, true);
  assert.notEqual(account.password, "first-run-password-123");
  assert.equal(await verifyPassword({ hash: account.password, password: "first-run-password-123" }), true);
  assert.equal(await verifyPassword({ hash: config.recovery_pin_hash, password: "482915" }), true);

  process.env.INITIAL_ADMIN_PASSWORD = "changed-environment-password-456";
  process.env.ADMIN_RECOVERY_PIN = "751204";
  assert.equal(await bootstrapInitialAdmin(sql), "ready");
  const [unchangedAccount] = await sql<{ password: string }>`
    select password from "account" where "userId" = ${user.id} and "providerId" = 'credential'
  `;
  const [unchangedConfig] = await sql<{ recovery_pin_hash: string }>`
    select recovery_pin_hash from admin_auth_config where id = 1
  `;
  assert.equal(await verifyPassword({ hash: unchangedAccount.password, password: "first-run-password-123" }), true);
  assert.equal(await verifyPassword({ hash: unchangedAccount.password, password: "changed-environment-password-456" }), false);
  assert.equal(await verifyPassword({ hash: unchangedConfig.recovery_pin_hash, password: "482915" }), true);
  assert.equal(await verifyPassword({ hash: unchangedConfig.recovery_pin_hash, password: "751204" }), false);
});
