-- user_id is the Neon Auth user id (the JWT `sub` claim).
create table if not exists public.relationship_profiles (
  user_id text primary key,
  summary text not null check (char_length(summary) between 1 and 1000),
  preferred_tone text check (char_length(preferred_tone) between 1 and 500),
  conflict_preferences text check (char_length(conflict_preferences) between 1 and 500),
  support_preferences text check (char_length(support_preferences) between 1 and 500),
  updated_at timestamptz not null default now()
);
