import { useCallback, useEffect, useState } from "react";
import { listAccessRequests, reviewAccessRequest } from "@/lib/site/admin-api";
import { Notice, Panel } from "./shell";

type AccessRequest = {
  id: string;
  name: string;
  email: string;
  reason: string;
  requested_at: string;
};

export function AccessRequestsPanel() {
  const [rows, setRows] = useState<AccessRequest[]>([]);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busyId, setBusyId] = useState("");
  const [loaded, setLoaded] = useState(false);

  const load = useCallback(() => {
    setError("");
    void listAccessRequests()
      .then((value) => setRows(value as AccessRequest[]))
      .catch((reason: Error) => setError(reason.message))
      .finally(() => setLoaded(true));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function review(userId: string, decision: "verify" | "reject") {
    setError("");
    setMessage("");
    setBusyId(userId);
    try {
      const result = await reviewAccessRequest({ data: { userId, decision } });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setMessage(
        decision === "verify"
          ? "Request verified. A super admin must still assign the dashboard role."
          : "Access request declined.",
      );
      load();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not review this request.");
    } finally {
      setBusyId("");
    }
  }

  return (
    <Panel title="Access requests">
      <p className="mb-4 max-w-3xl text-sm leading-6 text-muted">
        Review new account requests. Super admins and existing admins can verify identity; only a super admin can assign or change dashboard roles.
      </p>
      <Notice error={error} />
      {message ? <p role="status" className="mb-4 text-sm text-ok">{message}</p> : null}
      {!loaded && !error ? <p className="text-sm text-muted">Loading requests…</p> : null}
      {loaded && rows.length === 0 && !error ? (
        <p className="rounded-xl border border-line bg-card p-4 text-sm text-muted">No requests are waiting for review.</p>
      ) : null}
      <ul className="grid gap-3">
        {rows.map((row) => (
          <li key={row.id} className="rounded-xl border border-line bg-card p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="font-semibold text-navy">{row.name}</h2>
                <p className="text-sm text-muted">{row.email} · {row.requested_at}</p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={Boolean(busyId)}
                  className="rounded-md bg-navy px-3 py-2 text-sm font-semibold text-on-navy disabled:opacity-60"
                  onClick={() => void review(row.id, "verify")}
                >
                  {busyId === row.id ? "Saving…" : "Verify"}
                </button>
                <button
                  type="button"
                  disabled={Boolean(busyId)}
                  className="rounded-md border border-line px-3 py-2 text-sm font-semibold text-danger disabled:opacity-60"
                  onClick={() => void review(row.id, "reject")}
                >
                  Decline
                </button>
              </div>
            </div>
            <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-muted">{row.reason}</p>
          </li>
        ))}
      </ul>
    </Panel>
  );
}
