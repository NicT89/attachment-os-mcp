-- Additive migration: authenticated deletion requests and a save fence.
-- Apply before deploying 0.5.0. Existing claim callers still receive known outcomes.
begin;
create table if not exists public.account_deletion_requests (
  user_id text primary key,
  requested_at timestamptz not null default now()
);
revoke all on public.account_deletion_requests from public;

create or replace function public.request_account_deletion(p_user text)
returns void language plpgsql security invoker set search_path = public, pg_temp as $$
begin
  perform pg_advisory_xact_lock(hashtextextended(p_user, 0));
  insert into account_deletion_requests(user_id) values(p_user) on conflict do nothing;
  delete from relationship_profiles where user_id = p_user;
end $$;
revoke all on function public.request_account_deletion(text) from public;

create or replace function public.claim_guest_profile(p_hash text, p_user text, p_replace boolean)
returns text language plpgsql security invoker set search_path = public, pg_temp as $$
declare sid uuid;
begin
  select id into sid from guest_sessions where save_code_hash = p_hash
    and save_code_expires_at > clock_timestamp() and expires_at > clock_timestamp() for update;
  if not found then return 'invalid'; end if;
  perform pg_advisory_xact_lock(hashtextextended(p_user, 0));
  if exists(select 1 from account_deletion_requests where user_id = p_user) then return 'invalid'; end if;
  perform 1 from guest_profiles where session_id = sid for update;
  if not found then return 'empty'; end if;
  if not p_replace and exists(select 1 from relationship_profiles where user_id = p_user) then
    return 'exists';
  end if;
  insert into relationship_profiles(user_id,summary,preferred_tone,conflict_preferences,support_preferences,updated_at)
  select p_user,summary,preferred_tone,conflict_preferences,support_preferences,now()
  from guest_profiles where session_id = sid
  on conflict(user_id) do update set summary=excluded.summary,preferred_tone=excluded.preferred_tone,
    conflict_preferences=excluded.conflict_preferences,support_preferences=excluded.support_preferences,updated_at=now()
  where p_replace;
  if not found then return 'exists'; end if;
  delete from guest_sessions where id=sid;
  return 'saved';
end $$;
revoke all on function public.claim_guest_profile(text,text,boolean) from public;

commit;
