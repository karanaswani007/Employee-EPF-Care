create table if not exists admin_auth_config (
  id int primary key check (id = 1),
  recovery_pin_hash text not null,
  bootstrap_completed boolean not null default false,
  updated_at timestamptz not null default now()
);

create table if not exists admin_auth_attempts (
  kind text not null check (kind in ('password', 'recovery')),
  subject text not null,
  failed_count int not null default 0,
  locked_until timestamptz,
  updated_at timestamptz not null default now(),
  primary key (kind, subject)
);
