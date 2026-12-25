import type { Sql } from "@/lib/db";

export type LockoutKind = "password" | "recovery";

export async function isLocked(
  sql: Sql,
  kind: LockoutKind,
  subject: string,
): Promise<boolean> {
  const [row] = await sql<{ locked: boolean }>`
    select coalesce(
      (select locked_until > now()
       from admin_auth_attempts
       where kind = ${kind} and subject = ${subject}),
      false
    ) as locked
  `;
  return row.locked;
}

export async function recordFailure(
  sql: Sql,
  kind: LockoutKind,
  subject: string,
): Promise<{ attempts: number; locked: boolean }> {
  const [row] = await sql<{ failed_count: number; locked: boolean }>`
    insert into admin_auth_attempts (kind, subject, failed_count, updated_at)
    values (${kind}, ${subject}, 1, now())
    on conflict (kind, subject) do update set
      failed_count = case
        when admin_auth_attempts.locked_until > now() then admin_auth_attempts.failed_count
        when admin_auth_attempts.locked_until is not null then 1
        else admin_auth_attempts.failed_count + 1
      end,
      locked_until = case
        when admin_auth_attempts.locked_until > now() then admin_auth_attempts.locked_until
        when (case
          when admin_auth_attempts.locked_until is not null then 1
          else admin_auth_attempts.failed_count + 1
        end) >= 5 then now() + interval '15 minutes'
        else null
      end,
      updated_at = now()
    returning failed_count, coalesce(locked_until > now(), false) as locked
  `;
  return { attempts: row.failed_count, locked: row.locked };
}

export async function clearFailures(
  sql: Sql,
  kind: LockoutKind,
  subject: string,
): Promise<void> {
  await sql`delete from admin_auth_attempts where kind = ${kind} and subject = ${subject}`;
}
