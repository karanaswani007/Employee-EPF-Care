import { randomUUID } from "node:crypto";
import { hashPassword } from "better-auth/crypto";
import type { Sql } from "@/lib/db";
import { setCredentialPassword } from "./password.server.ts";

export type BootstrapStatus = "ready" | "missing" | "incomplete" | "invalid" | "blocked";

export async function bootstrapInitialAdmin(sql: Sql): Promise<BootstrapStatus> {
  const email = process.env.INITIAL_ADMIN_EMAIL?.trim().toLowerCase() ?? "";
  const name = process.env.INITIAL_ADMIN_NAME?.trim() ?? "";
  const password = process.env.INITIAL_ADMIN_PASSWORD ?? "";
  const pin = process.env.ADMIN_RECOVERY_PIN?.trim() ?? "";
  const values = [email, name, password, pin];

  if (values.every((value) => !value)) return "missing";
  if (values.some((value) => !value)) return "incomplete";
  if (
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    name.length < 2 ||
    name.length > 120 ||
    password.length < 12 ||
    password.length > 128 ||
    !/^\d{6}$/.test(pin)
  ) {
    return "invalid";
  }

  const [config] = await sql<{ bootstrap_completed: boolean }>`
    select bootstrap_completed from admin_auth_config where id = 1
  `;
  if (config?.bootstrap_completed) return "ready";

  if (!config) {
    const recoveryPinHash = await hashPassword(pin);
    await sql`
      insert into admin_auth_config (id, recovery_pin_hash)
      values (1, ${recoveryPinHash})
      on conflict (id) do nothing
    `;
  }

  const [{ n: staffCount }] = await sql<{ n: number }>`
    select count(*)::int as n from staff
  `;
  let [user] = await sql<{ id: string }>`
    select id from "user" where lower(email) = ${email} limit 1
  `;

  if (!user && staffCount > 0) return "blocked";
  if (!user) {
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
  if (!user) return "blocked";

  if (staffCount > 0) {
    const [existingStaff] = await sql<{ role: string; active: boolean }>`
      select role, active from staff where user_id = ${user.id}
    `;
    if (existingStaff?.role !== "super_admin" || !existingStaff.active) return "blocked";
  }

  await setCredentialPassword(sql, user.id, password);

  if (staffCount === 0) {
    await sql`
      insert into staff (user_id, role, active)
      values (${user.id}, 'super_admin', true)
      on conflict (user_id) do nothing
    `;
  }
  await sql`
    update admin_auth_config set bootstrap_completed = true, updated_at = now()
    where id = 1
  `;
  return "ready";
}
