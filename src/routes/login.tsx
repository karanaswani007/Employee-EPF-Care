import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { signInWithEmail } from "@/lib/auth/client";
import { fieldClass } from "@/lib/site/ui";
import {
  getAdminLoginStatus,
  resetPasswordWithPin,
  submitStaffAccessRequest,
} from "@/lib/site/admin-api";
import { Logo } from "@/components/site/chrome";

type SetupHint = "ready" | "missing" | "incomplete" | "invalid" | "blocked";
type LoginStatus = { ready: boolean; recoveryReady: boolean; setupHint: SetupHint };

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Staff sign in | Employee EPF Care India" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const [status, setStatus] = useState<LoginStatus | null>(null);
  const [statusLoadError, setStatusLoadError] = useState(false);
  const [mode, setMode] = useState<"login" | "reset" | "request">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [requestName, setRequestName] = useState("");
  const [requestEmail, setRequestEmail] = useState("");
  const [requestPassword, setRequestPassword] = useState("");
  const [confirmRequestPassword, setConfirmRequestPassword] = useState("");
  const [requestReason, setRequestReason] = useState("");
  const [pin, setPin] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    void getAdminLoginStatus()
      .then(setStatus)
      .catch(() => setStatusLoadError(true));
  }, []);

  function signIn(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!status?.ready) return;
    setError("");
    setMessage("");
    setBusy(true);
    void signInWithEmail(email, password)
      .then(({ error: signInError }) => {
        if (signInError) {
          setError(signInError.message ?? "Sign-in failed. Check your credentials and try again.");
          return;
        }
        window.location.assign("/admin");
      })
      .catch((reason: Error) => setError(reason.message))
      .finally(() => setBusy(false));
  }

  function reset(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!status?.ready || !status.recoveryReady) return;
    setError("");
    setMessage("");
    if (newPassword !== confirmPassword) {
      setError("The new passwords do not match.");
      return;
    }
    setBusy(true);
    void resetPasswordWithPin({ data: { email, pin, newPassword } })
      .then((result) => {
        if (!result.ok) {
          setError(result.error);
          return;
        }
        setMessage("If the account and recovery PIN are valid, the password has been updated.");
        setMode("login");
        setPin("");
        setPassword("");
        setNewPassword("");
        setConfirmPassword("");
      })
      .catch((reason: Error) => setError(reason.message))
      .finally(() => setBusy(false));
  }

  function requestAccess(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!status?.ready) return;
    setError("");
    setMessage("");
    if (requestPassword !== confirmRequestPassword) {
      setError("The passwords do not match.");
      return;
    }
    setBusy(true);
    void submitStaffAccessRequest({
      data: {
        name: requestName,
        email: requestEmail,
        password: requestPassword,
        reason: requestReason,
      },
    })
      .then(async (result) => {
        if (!result.ok) {
          setError(result.error);
          return;
        }
        const normalizedEmail = requestEmail.trim().toLowerCase();
        setEmail(normalizedEmail);
        setPassword(requestPassword);
        setMode("login");
        setMessage("Request submitted. Dashboard access stays blocked until an existing admin verifies it and a super admin assigns a role.");
        const { error: signInError } = await signInWithEmail(normalizedEmail, requestPassword);
        if (signInError) {
          setError(signInError.message ?? "Request submitted. Sign in after your account is ready.");
          return;
        }
        window.location.assign("/admin");
      })
      .catch((reason: Error) => setError(reason.message))
      .finally(() => setBusy(false));
  }

  const setupMessage = status?.setupHint === "incomplete"
    ? "Initial admin setup is incomplete. Configure all four server values: INITIAL_ADMIN_EMAIL, INITIAL_ADMIN_NAME, INITIAL_ADMIN_PASSWORD (12–128 characters), and ADMIN_RECOVERY_PIN (six digits)."
    : status?.setupHint === "invalid"
      ? "Initial admin setup values are invalid. Check the email, name, 12–128 character password, and six-digit recovery PIN."
      : status?.setupHint === "blocked"
        ? "The database already contains staff accounts, so first-admin setup cannot claim an account. Sign in with an existing super admin or have the owner configure matching credentials."
        : status?.setupHint === "missing"
          ? "Admin setup has not been configured. The site owner must set the initial administrator credentials and six-digit recovery PIN in the server environment."
          : "No active password-enabled admin account is available. Contact the site owner.";

  return (
    <main className="grid min-h-screen place-items-center bg-paper px-4">
      <div className="w-full max-w-md rounded-2xl border border-line bg-card p-6 shadow-card">
        <Logo />
        <h1 className="mt-6 font-display text-2xl font-semibold text-navy">
          {mode === "login"
            ? "Staff sign in"
            : mode === "reset"
              ? "Reset your password"
              : "Request dashboard access"}
        </h1>
        <p className="mt-2 text-sm text-muted">
          {mode === "login"
            ? "Use the individual email and password provided by your administrator."
            : mode === "reset"
              ? "Enter your registered staff email, the six-digit recovery PIN, and a new password."
              : "Create a password account and explain why you need staff access. An existing admin must verify your request; a super admin assigns the role."}
        </p>
        {statusLoadError ? (
          <p role="alert" className="mt-4 rounded-lg border border-line bg-paper p-3 text-sm text-muted">
            Admin setup could not be checked. Refresh the page or contact the site owner.
          </p>
        ) : null}
        {status && !status.ready ? (
          <p role="status" className="mt-4 rounded-lg border border-line bg-paper p-3 text-sm text-muted">
            {setupMessage}
          </p>
        ) : null}
        {status && status.ready && !status.recoveryReady && mode === "reset" ? (
          <p role="status" className="mt-4 rounded-lg border border-line bg-paper p-3 text-sm text-muted">
            Password recovery is not configured. Contact the site owner.
          </p>
        ) : null}
        {error ? <p role="alert" className="mt-4 text-sm text-danger">{error}</p> : null}
        {message ? <p role="status" className="mt-4 text-sm text-ok">{message}</p> : null}
        {mode === "login" ? (
          <form className="mt-6 grid gap-3" onSubmit={signIn}>
            <label className="grid gap-1 text-sm font-medium text-navy">
              Email address
              <input
                className={fieldClass()}
                type="email"
                autoComplete="username"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
            </label>
            <label className="grid gap-1 text-sm font-medium text-navy">
              Password
              <input
                className={fieldClass()}
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
            </label>
            <button disabled={busy || status === null || !status.ready} className="mt-2 h-11 rounded-md bg-navy text-sm font-semibold text-on-navy disabled:opacity-60" type="submit">
              {busy ? "Signing in…" : statusLoadError ? "Setup unavailable" : status === null ? "Checking setup…" : status.ready ? "Sign in" : "Setup required"}
            </button>
            <button disabled={busy || status === null || !status.ready || !status.recoveryReady} type="button" className="text-sm font-medium text-royal underline disabled:cursor-not-allowed disabled:opacity-50" onClick={() => { setError(""); setMessage(""); setMode("reset"); }}>
              Forgot password?
            </button>
            <button
              disabled={busy || status === null || !status.ready}
              type="button"
              className="text-sm font-medium text-royal underline disabled:cursor-not-allowed disabled:opacity-50"
              onClick={() => { setError(""); setMessage(""); setMode("request"); }}
            >
              Request dashboard access
            </button>
          </form>
        ) : mode === "reset" ? (
          <form className="mt-6 grid gap-3" onSubmit={reset}>
            <label className="grid gap-1 text-sm font-medium text-navy">
              Staff email
              <input className={fieldClass()} type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} />
            </label>
            <label className="grid gap-1 text-sm font-medium text-navy">
              Six-digit recovery PIN
              <input className={fieldClass()} type="text" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} autoComplete="one-time-code" required value={pin} onChange={(event) => setPin(event.target.value)} />
            </label>
            <label className="grid gap-1 text-sm font-medium text-navy">
              New password (12+ characters)
              <input className={fieldClass()} type="password" autoComplete="new-password" minLength={12} maxLength={128} required value={newPassword} onChange={(event) => setNewPassword(event.target.value)} />
            </label>
            <label className="grid gap-1 text-sm font-medium text-navy">
              Confirm new password
              <input className={fieldClass()} type="password" autoComplete="new-password" minLength={12} maxLength={128} required value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} />
            </label>
            <button disabled={busy || status === null || !status.ready || !status.recoveryReady} className="mt-2 h-11 rounded-md bg-navy text-sm font-semibold text-on-navy disabled:opacity-60" type="submit">
              {busy ? "Updating…" : "Reset password"}
            </button>
            <button type="button" className="text-sm font-medium text-royal underline" onClick={() => { setError(""); setMessage(""); setMode("login"); }}>
              Back to sign in
            </button>
          </form>
        ) : (
          <form className="mt-6 grid gap-3" onSubmit={requestAccess}>
            <label className="grid gap-1 text-sm font-medium text-navy">
              Full name
              <input className={fieldClass()} type="text" autoComplete="name" minLength={2} maxLength={120} required value={requestName} onChange={(event) => setRequestName(event.target.value)} />
            </label>
            <label className="grid gap-1 text-sm font-medium text-navy">
              Email address
              <input className={fieldClass()} type="email" autoComplete="email" maxLength={160} required value={requestEmail} onChange={(event) => setRequestEmail(event.target.value)} />
            </label>
            <label className="grid gap-1 text-sm font-medium text-navy">
              Password (12+ characters)
              <input className={fieldClass()} type="password" autoComplete="new-password" minLength={12} maxLength={128} required value={requestPassword} onChange={(event) => setRequestPassword(event.target.value)} />
            </label>
            <label className="grid gap-1 text-sm font-medium text-navy">
              Confirm password
              <input className={fieldClass()} type="password" autoComplete="new-password" minLength={12} maxLength={128} required value={confirmRequestPassword} onChange={(event) => setConfirmRequestPassword(event.target.value)} />
            </label>
            <label className="grid gap-1 text-sm font-medium text-navy">
              Reason for access
              <textarea className={`${fieldClass()} min-h-24 py-2`} minLength={10} maxLength={500} required value={requestReason} onChange={(event) => setRequestReason(event.target.value)} />
            </label>
            <p className="text-xs leading-5 text-muted">Your account remains unable to access staff tools until it is reviewed and assigned a role.</p>
            <button disabled={busy || status === null || !status.ready} className="mt-2 h-11 rounded-md bg-navy text-sm font-semibold text-on-navy disabled:opacity-60" type="submit">
              {busy ? "Submitting…" : "Submit access request"}
            </button>
            <button type="button" className="text-sm font-medium text-royal underline" onClick={() => { setError(""); setMessage(""); setMode("login"); }}>
              Back to sign in
            </button>
          </form>
        )}
        <p className="mt-5 border-t border-line pt-4 text-xs leading-5 text-muted">
          Sign-in alone does not grant dashboard access. Never include EPF identifiers, passwords, or OTPs in an access request.
        </p>
      </div>
    </main>
  );
}
