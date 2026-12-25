import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { signInWithEmail } from "@/lib/auth/client";
import { fieldClass } from "@/lib/site/ui";
import { getAdminLoginStatus, resetPasswordWithPin } from "@/lib/site/admin-api";
import { Logo } from "@/components/site/chrome";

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
  const [status, setStatus] = useState<{ ready: boolean; recoveryReady: boolean } | null>(null);
  const [mode, setMode] = useState<"login" | "reset">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [pin, setPin] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    void getAdminLoginStatus()
      .then(setStatus)
      .catch(() => setStatus({ ready: false, recoveryReady: false }));
  }, []);

  function signIn(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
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

  return (
    <main className="grid min-h-screen place-items-center bg-paper px-4">
      <div className="w-full max-w-md rounded-2xl border border-line bg-card p-6 shadow-card">
        <Logo />
        <h1 className="mt-6 font-display text-2xl font-semibold text-navy">
          {mode === "login" ? "Staff sign in" : "Reset your password"}
        </h1>
        <p className="mt-2 text-sm text-muted">
          {mode === "login"
            ? "Use the individual email and password provided by your administrator."
            : "Enter your registered staff email, the six-digit recovery PIN, and a new password."}
        </p>
        {status && !status.ready ? (
          <p role="status" className="mt-4 rounded-lg border border-line bg-paper p-3 text-sm text-muted">
            Admin access is not initialized. The site owner must configure the initial administrator credentials and recovery PIN in the server environment.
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
            <button disabled={busy} className="mt-2 h-11 rounded-md bg-navy text-sm font-semibold text-on-navy disabled:opacity-60" type="submit">
              {busy ? "Signing in…" : "Sign in"}
            </button>
            <button type="button" className="text-sm font-medium text-royal underline" onClick={() => { setError(""); setMessage(""); setMode("reset"); }}>
              Forgot password?
            </button>
          </form>
        ) : (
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
            <button disabled={busy || (status !== null && !status.recoveryReady)} className="mt-2 h-11 rounded-md bg-navy text-sm font-semibold text-on-navy disabled:opacity-60" type="submit">
              {busy ? "Updating…" : "Reset password"}
            </button>
            <button type="button" className="text-sm font-medium text-royal underline" onClick={() => { setError(""); setMessage(""); setMode("login"); }}>
              Back to sign in
            </button>
          </form>
        )}
        <p className="mt-5 border-t border-line pt-4 text-xs leading-5 text-muted">
          Staff accounts are created by a super admin. Sign-in alone does not grant dashboard access.
        </p>
      </div>
    </main>
  );
}
