-- Guest sessions: anyone can use the MCP without signing in. A guest gets a
-- random key (only its SHA-256 hash is stored). Unsaved guest data expires
-- after 24 hours. A guest can create a one-time save code, sign up on the
-- website, and move their data into relationship_profiles under their account.
create table if not exists public.guest_sessions (
  id uuid primary key default gen_random_uuid(),
  key_hash text not null unique,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '24 hours',
  save_code_hash text unique,
  save_code_expires_at timestamptz
);

create index if not exists guest_sessions_expires_at_idx on public.guest_sessions (expires_at);

create table if not exists public.guest_profiles (
  session_id uuid primary key references public.guest_sessions (id) on delete cascade,
  summary text not null check (char_length(summary) between 1 and 1000),
  preferred_tone text check (char_length(preferred_tone) between 1 and 500),
  conflict_preferences text check (char_length(conflict_preferences) between 1 and 500),
  support_preferences text check (char_length(support_preferences) between 1 and 500),
  updated_at timestamptz not null default now()
);
