-- Anonymous, opt-in plan capability. No profile or answer linkage.
create table if not exists public.practice_plans (
  key_hash text primary key check(length(key_hash)=64),
  practices smallint[] not null check(cardinality(practices)<=8),
  completed integer not null default 0 check(completed between 0 and 1073741823),
  expires_at timestamptz not null default (now()+interval '45 days')
);
alter table public.practice_plans enable row level security;
revoke all on public.practice_plans from public;
create index if not exists practice_plans_expiry on public.practice_plans(expires_at);
