import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { PGlite } from "@electric-sql/pglite";
import type { Sql } from "@/lib/db";
import { isLocked, recordFailure } from "./lockout.ts";

let pg: PGlite;
let sql: Sql;

before(async () => {
  pg = new PGlite();
  await pg.exec(`
    create table admin_auth_attempts (
      kind text not null,
      subject text not null,
      failed_count int not null default 0,
      locked_until timestamptz,
      updated_at timestamptz not null default now(),
      primary key (kind, subject)
    )
  `);
  sql = (async <T>(strings: TemplateStringsArray, ...values: unknown[]) => {
    let query = strings[0];
    for (let index = 0; index < values.length; index += 1) {
      query += `$${index + 1}${strings[index + 1]}`;
    }
    return (await pg.query(query, values)).rows as T[];
  }) as Sql;
  sql.query = async <T>(query: string, values: unknown[] = []) =>
    (await pg.query(query, values)).rows as T[];
});

after(async () => {
  await pg.close();
});

test("the fifth failed password attempt locks for 15 minutes", async () => {
  for (let attempt = 1; attempt < 5; attempt += 1) {
    const state = await recordFailure(sql, "password", "staff@example.com");
    assert.equal(state.attempts, attempt);
    assert.equal(state.locked, false);
  }

  const fifth = await recordFailure(sql, "password", "staff@example.com");
  assert.equal(fifth.attempts, 5);
  assert.equal(fifth.locked, true);
  assert.equal(await isLocked(sql, "password", "staff@example.com"), true);
  const [row] = await sql<{ locked_until: string }>`
    select locked_until from admin_auth_attempts
    where kind = 'password' and subject = 'staff@example.com'
  `;
  const remainingMs = new Date(row.locked_until).getTime() - Date.now();
  assert.ok(remainingMs > 0 && remainingMs <= 15 * 60 * 1000);
});

test("a failed attempt after lockout expiry starts a fresh count", async () => {
  await pg.exec(`
    insert into admin_auth_attempts (kind, subject, failed_count, locked_until)
    values ('recovery', 'global', 5, now() - interval '1 minute')
  `);

  const state = await recordFailure(sql, "recovery", "global");
  assert.equal(state.attempts, 1);
  assert.equal(state.locked, false);
});
