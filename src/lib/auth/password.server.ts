import { randomUUID } from "node:crypto";
import { hashPassword } from "better-auth/crypto";
import type { Sql } from "@/lib/db";

export async function setCredentialPassword(
  sql: Sql,
  userId: string,
  password: string,
): Promise<void> {
  const passwordHash = await hashPassword(password);
  const [account] = await sql<{ id: string }>`
    select id from "account"
    where "userId" = ${userId} and "providerId" = 'credential' and "accountId" = ${userId}
    limit 1
  `;
  if (account) {
    await sql`
      update "account" set password = ${passwordHash}, "updatedAt" = now()
      where id = ${account.id}
    `;
  } else {
    await sql`
      insert into "account" (
        id, "accountId", "providerId", "userId", password, "createdAt", "updatedAt"
      ) values (
        ${randomUUID()}, ${userId}, 'credential', ${userId}, ${passwordHash}, now(), now()
      )
    `;
  }
  await sql`delete from "session" where "userId" = ${userId}`;
}
