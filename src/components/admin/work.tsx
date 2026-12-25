import { Link } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  addEnquiryNote,
  deleteEnquiry,
  exportEnquiries,
  getDashboard,
  getEnquiry,
  listAudit,
  listEnquiries,
  updateEnquiryStatus,
} from "@/lib/site/admin-api";
import { fieldClass } from "@/lib/site/ui";
import { STATUS_LABEL } from "@/lib/site/format";
import { customerTypes, enquiryStatuses } from "@/lib/site/validation";
import { Notice, Panel } from "./shell";

type Filters = {
  q: string;
  status: string;
  service: string;
  customerType: string;
  from: string;
  to: string;
  page: number;
};

const blankFilters: Filters = { q: "", status: "", service: "", customerType: "", from: "", to: "", page: 1 };

export function DashboardPanel() {
  const [data, setData] = useState<Awaited<ReturnType<typeof getDashboard>> | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    void getDashboard().then(setData).catch((reason: Error) => setError(reason.message));
  }, []);
  if (!data) return <p className="text-muted">{error || "Loading overview…"}</p>;
  const cards = [
    ["Total", data.total],
    ["New", data.byStatus.new],
    ["In progress", data.byStatus.in_progress],
    ["Converted", data.byStatus.converted],
    ["Closed", data.byStatus.closed],
    ["Services", data.services],
    ["Articles", data.posts],
  ];
  return (
    <Panel title="Overview">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map(([label, value]) => (
          <article key={String(label)} className="rounded-xl border border-line bg-card p-4">
            <p className="text-sm text-muted">{label}</p>
            <p className="mt-1 font-display text-3xl font-semibold tabular-nums text-navy">{value}</p>
          </article>
        ))}
      </div>
      <div className="mt-6 h-64 rounded-xl border border-line bg-card p-3">
        <h2 className="px-2 text-sm font-semibold">Enquiries, last 14 days</h2>
        <ResponsiveContainer width="100%" height="90%">
          <BarChart data={data.trend}>
            <XAxis dataKey="day" tick={{ fontSize: 11 }} />
            <YAxis allowDecimals={false} width={28} />
            <Tooltip />
            <Bar dataKey="count" fill="var(--color-navy)" radius={4} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <section className="rounded-xl border border-line bg-card p-4">
          <h2 className="font-semibold">Recent enquiries</h2>
          {data.recent.length === 0 ? <p className="mt-2 text-sm text-muted">None yet, or your role cannot view them.</p> : null}
          <ul className="mt-3 space-y-2 text-sm">
            {data.recent.map((row) => (
              <li key={String(row.id)}>
                <Link to="/admin/enquiries/$enquiryId" params={{ enquiryId: String(row.id) }} className="text-royal hover:underline">
                  {String(row.reference)} · {String(row.full_name)}
                </Link>
                <span className="text-muted"> · {STATUS_LABEL[String(row.status)] ?? String(row.status)}</span>
              </li>
            ))}
          </ul>
        </section>
        <section className="rounded-xl border border-line bg-card p-4">
          <h2 className="font-semibold">Email outbox</h2>
          <p className="mt-1 text-sm text-muted">Messages are stored here until a mail provider is connected. Nothing is sent automatically.</p>
          <ul className="mt-3 space-y-2 text-sm">
            {data.outbox.map((row) => (
              <li key={String(row.id)}>{String(row.reference)} — {String(row.detail)}</li>
            ))}
          </ul>
        </section>
      </div>
    </Panel>
  );
}

export function EnquiriesPanel() {
  const [filters, setFilters] = useState<Filters>(blankFilters);
  const [draft, setDraft] = useState<Filters>(blankFilters);
  const [rows, setRows] = useState<Awaited<ReturnType<typeof listEnquiries>> | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    void listEnquiries({ data: filters })
      .then((value) => {
        setRows(value);
        setError("");
      })
      .catch((reason: Error) => setError(reason.message));
  }, [filters]);

  return (
    <Panel
      title="Enquiries"
      action={
        <button
          type="button"
          className="h-10 rounded-md border border-line bg-card px-3 text-sm font-semibold"
          onClick={() => {
            void exportEnquiries({ data: filters }).then((result) => {
              const blob = new Blob([result.csv], { type: "text/csv" });
              const url = URL.createObjectURL(blob);
              const anchor = document.createElement("a");
              anchor.href = url;
              anchor.download = "enquiries.csv";
              anchor.click();
              URL.revokeObjectURL(url);
            });
          }}
        >
          Export CSV
        </button>
      }
    >
      <Notice error={error} />
      <form
        className="grid gap-2 sm:grid-cols-3 lg:grid-cols-6"
        onSubmit={(event) => {
          event.preventDefault();
          setFilters({ ...draft, page: 1 });
        }}
      >
        <input className={fieldClass()} placeholder="Search" aria-label="Search" value={draft.q} onChange={(event) => setDraft({ ...draft, q: event.target.value })} />
        <select className={fieldClass()} aria-label="Status" value={draft.status} onChange={(event) => setDraft({ ...draft, status: event.target.value })}>
          <option value="">Any status</option>
          {enquiryStatuses.map((status) => <option key={status} value={status}>{STATUS_LABEL[status]}</option>)}
        </select>
        <select className={fieldClass()} aria-label="Customer type" value={draft.customerType} onChange={(event) => setDraft({ ...draft, customerType: event.target.value })}>
          <option value="">Any customer</option>
          {customerTypes.map((type) => <option key={type}>{type}</option>)}
        </select>
        <input className={fieldClass()} type="date" aria-label="From" value={draft.from} onChange={(event) => setDraft({ ...draft, from: event.target.value })} />
        <input className={fieldClass()} type="date" aria-label="To" value={draft.to} onChange={(event) => setDraft({ ...draft, to: event.target.value })} />
        <button className="h-11 rounded-md bg-navy text-sm font-semibold text-on-navy" type="submit">Filter</button>
      </form>
      <div className="mt-4 overflow-auto rounded-xl border border-line bg-card">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-paper text-muted">
            <tr>
              {["Reference", "When", "Name", "Service", "State", "Status"].map((heading) => (
                <th key={heading} className="px-3 py-2 font-semibold">{heading}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows?.rows.map((row) => (
              <tr key={row.id} className="border-t border-line">
                <td className="px-3 py-2">
                  <Link to="/admin/enquiries/$enquiryId" params={{ enquiryId: String(row.id) }} className="font-semibold text-royal">
                    {row.reference}
                  </Link>
                </td>
                <td className="px-3 py-2 tabular-nums">{row.created_label}</td>
                <td className="px-3 py-2">{row.full_name}</td>
                <td className="px-3 py-2">{row.service_label}</td>
                <td className="px-3 py-2">{row.state}</td>
                <td className="px-3 py-2">{STATUS_LABEL[row.status] ?? row.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {rows && rows.rows.length === 0 ? <p className="p-4 text-sm text-muted">No enquiries match.</p> : null}
      </div>
      {rows ? (
        <div className="mt-3 flex items-center gap-3 text-sm">
          <button type="button" className="underline" disabled={filters.page <= 1} onClick={() => setFilters({ ...filters, page: filters.page - 1 })}>Previous</button>
          <span className="tabular-nums">Page {rows.page} · {rows.total} total</span>
          <button type="button" className="underline" disabled={rows.page * 20 >= rows.total} onClick={() => setFilters({ ...filters, page: filters.page + 1 })}>Next</button>
        </div>
      ) : null}
    </Panel>
  );
}

export function EnquiryDetail({ id }: { id: number }) {
  const [data, setData] = useState<Awaited<ReturnType<typeof getEnquiry>>>(null);
  const [note, setNote] = useState("");
  const [error, setError] = useState("");

  const load = useCallback(() => {
    void getEnquiry({ data: id }).then(setData).catch((reason: Error) => setError(reason.message));
  }, [id]);
  useEffect(() => {
    load();
  }, [load]);

  if (!data) return <p className="text-muted">{error || "Loading enquiry…"}</p>;
  const row = data.enquiry;
  return (
    <Panel title={String(row.reference)}>
      <Notice error={error} />
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-xl border border-line bg-card p-4 lg:col-span-2">
          <dl className="grid gap-2 text-sm sm:grid-cols-2">
            <Item label="Name" value={String(row.full_name)} />
            <Item label="Mobile" value={String(row.mobile)} />
            <Item label="Email" value={String(row.email || "—")} />
            <Item label="Customer" value={String(row.customer_type)} />
            <Item label="Service" value={String(row.service_label)} />
            <Item label="Place" value={`${row.city}, ${row.state}`} />
            <Item label="Contact via" value={String(row.contact_method)} />
            <Item label="Source" value={String(row.source)} />
          </dl>
          <p className="mt-4 whitespace-pre-wrap text-sm leading-6">{String(row.message)}</p>
          <p className="mt-3 text-xs text-muted">
            UTM {String(row.utm_source || "—")} / {String(row.utm_medium || "—")} / {String(row.utm_campaign || "—")}
          </p>
        </div>
        <div className="space-y-4">
          <label className="grid gap-1 text-sm font-semibold">
            Status
            <select
              className={fieldClass()}
              value={String(row.status)}
              onChange={(event) => {
                void updateEnquiryStatus({ data: { id, status: event.target.value } }).then(() => load());
              }}
            >
              {enquiryStatuses.map((status) => <option key={status} value={status}>{STATUS_LABEL[status]}</option>)}
            </select>
          </label>
          <button
            type="button"
            className="text-sm text-danger underline"
            onClick={() => {
              if (!confirm("Delete this enquiry?")) return;
              void deleteEnquiry({ data: id }).then(() => {
                window.location.href = "/admin/enquiries";
              });
            }}
          >
            Delete enquiry
          </button>
        </div>
      </div>
      <section className="mt-6">
        <h2 className="font-semibold">Internal notes</h2>
        <ul className="mt-2 space-y-2 text-sm">
          {data.notes.map((item) => (
            <li key={String(item.id)} className="rounded-lg bg-paper px-3 py-2">
              <span className="font-semibold">{String(item.author)}</span> · {String(item.created_label)}
              <p>{String(item.body)}</p>
            </li>
          ))}
        </ul>
        <form
          className="mt-3 flex gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            void addEnquiryNote({ data: { id, body: note } }).then((result) => {
              if (!result.ok) setError(result.error);
              else {
                setNote("");
                load();
              }
            });
          }}
        >
          <input className={fieldClass()} value={note} onChange={(event) => setNote(event.target.value)} placeholder="Add an internal note" />
          <button className="h-11 rounded-md bg-navy px-4 text-sm font-semibold text-on-navy" type="submit">Add</button>
        </form>
      </section>
      <section className="mt-6">
        <h2 className="font-semibold">Status history</h2>
        <ul className="mt-2 space-y-1 text-sm text-muted">
          {data.history.map((item) => (
            <li key={String(item.id)}>
              {String(item.created_label)} · {STATUS_LABEL[String(item.from_status)] || "Created"} → {STATUS_LABEL[String(item.to_status)] ?? String(item.to_status)}
            </li>
          ))}
        </ul>
      </section>
    </Panel>
  );
}

function Item({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-muted">{label}</dt>
      <dd className="font-semibold text-ink">{value}</dd>
    </div>
  );
}

export function AuditPanel() {
  const [rows, setRows] = useState<{ id: number; action: string; entity: string; entity_id: string; detail: string; created_label: string }[]>([]);
  const [error, setError] = useState("");
  useEffect(() => {
    void listAudit().then((value) => setRows(value as typeof rows)).catch((reason: Error) => setError(reason.message));
  }, []);
  return (
    <Panel title="Activity">
      <Notice error={error} />
      <p className="mb-4 max-w-2xl text-sm text-muted">Sensitive staff actions are recorded here. This list shows the latest forty entries.</p>
      <ul className="divide-y divide-line rounded-xl border border-line bg-card text-sm">
        {rows.map((row) => (
          <li key={row.id} className="grid gap-1 px-3 py-3 sm:grid-cols-[9rem_1fr]">
            <span className="text-muted">{row.created_label}</span>
            <span>
              <strong className="capitalize">{row.action}</strong> {row.entity}
              {row.entity_id ? ` · ${row.entity_id}` : ""}
              {row.detail ? <span className="block text-muted">{row.detail}</span> : null}
            </span>
          </li>
        ))}
      </ul>
      {rows.length === 0 && !error ? <p className="mt-3 text-sm text-muted">No activity yet.</p> : null}
    </Panel>
  );
}
