import { createFileRoute } from "@tanstack/react-router";
import { auth } from "@/lib/auth/server";
import { getSql } from "@/lib/db";
import { clearFailures, isLocked, recordFailure } from "@/lib/auth/lockout";

function isDisabledOAuthPath(pathname: string): boolean {
  return (
    pathname.includes("/oauth") ||
    pathname.includes("/callback") ||
    pathname.endsWith("/sign-in/social")
  );
}

function unavailable(message: string, status: number): Response {
  return Response.json({ code: "AUTH_METHOD_DISABLED", message }, { status });
}

async function handleAuthRequest(request: Request): Promise<Response> {
  const { pathname } = new URL(request.url);
  if (isDisabledOAuthPath(pathname)) {
    return unavailable("Social sign-in is disabled. Use your staff email and password.", 404);
  }
  if (request.method === "POST" && pathname.endsWith("/sign-up/email")) {
    return unavailable("Staff accounts can only be created by a super admin.", 403);
  }
  if (request.method !== "POST" || !pathname.endsWith("/sign-in/email")) {
    return auth.handler(request);
  }

  let body: unknown;
  try {
    body = await request.clone().json();
  } catch {
    return auth.handler(request);
  }
  if (
    !body ||
    typeof body !== "object" ||
    !("email" in body) ||
    typeof body.email !== "string" ||
    body.email.length > 160 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email) ||
    !("password" in body) ||
    typeof body.password !== "string" ||
    body.password.length > 128
  ) {
    return auth.handler(request);
  }

  const email = body.email.toLowerCase();
  const sql = await getSql();
  if (await isLocked(sql, "password", email)) {
    return unavailable("Too many failed sign-in attempts. Try again in 15 minutes.", 429);
  }

  const response = await auth.handler(request);
  if (response.status === 401) {
    const state = await recordFailure(sql, "password", email);
    if (state.locked) {
      return unavailable("Too many failed sign-in attempts. Try again in 15 minutes.", 429);
    }
  } else if (response.ok) {
    await clearFailures(sql, "password", email);
  }
  return response;
}

export const Route = createFileRoute("/api/auth/$")({
  server: {
    handlers: {
      GET: ({ request }) => handleAuthRequest(request),
      POST: ({ request }) => handleAuthRequest(request),
    },
  },
});
