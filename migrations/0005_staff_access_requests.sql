create table if not exists staff_access_requests (
  user_id text primary key references "user" (id) on delete cascade,
  status text not null check (status in ('pending', 'verified', 'rejected')),
  reason text not null default '',
  requested_at timestamptz not null default now(),
  reviewed_by text references "user" (id) on delete set null,
  reviewed_at timestamptz,
  updated_at timestamptz not null default now(),
  check (
    (status = 'pending' and reviewed_at is null and reviewed_by is null) or
    (status <> 'pending' and reviewed_at is not null)
  )
);

create index if not exists staff_access_requests_status_requested_idx
  on staff_access_requests (status, requested_at desc);

create table if not exists staff_access_request_limits (
  subject_hash text primary key,
  attempts int not null default 0 check (attempts >= 0),
  window_started_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists staff_access_request_limits_updated_idx
  on staff_access_request_limits (updated_at);
