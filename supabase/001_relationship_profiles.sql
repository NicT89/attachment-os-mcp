create table public.relationship_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  summary text not null check (char_length(summary) between 1 and 1000),
  preferred_tone text check (char_length(preferred_tone) between 1 and 500),
  conflict_preferences text check (char_length(conflict_preferences) between 1 and 500),
  support_preferences text check (char_length(support_preferences) between 1 and 500)
);

alter table public.relationship_profiles enable row level security;
revoke all on public.relationship_profiles from anon, public;
grant select, insert, update, delete on public.relationship_profiles to authenticated;

create policy "Users access their own profile"
on public.relationship_profiles for all to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);
