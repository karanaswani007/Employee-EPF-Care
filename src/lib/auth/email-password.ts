/**
 * Local email/password sign-in (this app's Better Auth DB — not the broker).
 *
 * Email/password is the only staff sign-in method. Public sign-up is blocked
 * by the auth route; staff accounts are provisioned by a super admin.
 *
 * Do NOT edit `server.ts` for this — that file is frozen pre-wired config.
 */
export const emailAndPasswordEnabled = true;
