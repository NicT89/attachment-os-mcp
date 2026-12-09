import { createHash, randomBytes } from 'node:crypto';
import { database } from '@/lib/db';

/**
 * Guest sessions. The guest key and save code are random secrets; only their
 * SHA-256 hashes are stored, so a database leak does not expose usable keys.
 * Every guest query filters on the session that the key resolves to.
 */

const secret = () => randomBytes(32).toString('base64url');
const hash = (value: string) => createHash('sha256').update(value).digest('hex');

export async function createGuestSession() {
  const sql = database();
  // Physically remove expired guest data (it is already unreadable once expired).
  await sql`delete from guest_sessions where expires_at < now()`;
  const guestKey = secret();
  const rows = (await sql`
    insert into guest_sessions (key_hash) values (${hash(guestKey)})
    returning expires_at`) as { expires_at: Date }[];
  return { guestKey, expiresAt: new Date(rows[0].expires_at).toISOString() };
}

/** The live session id for a guest key, or undefined if unknown or expired. */
export async function guestSessionId(guestKey: string) {
  const rows = (await database()`
    select id from guest_sessions
    where key_hash = ${hash(guestKey)} and expires_at > now()`) as { id: string }[];
  return rows[0]?.id;
}

/** Creates a one-hour, one-time save code and keeps the session alive at least that long. */
export async function createSaveCode(sessionId: string) {
  const code = secret();
  const rows = (await database()`
    update guest_sessions set
      save_code_hash = ${hash(code)},
      save_code_expires_at = now() + interval '1 hour',
      expires_at = greatest(expires_at, now() + interval '1 hour')
    where id = ${sessionId} and expires_at > now()
    returning save_code_expires_at`) as { save_code_expires_at: Date }[];
  if (!rows[0]) return undefined;
  return { code, expiresAt: new Date(rows[0].save_code_expires_at).toISOString() };
}

export type ClaimResult = 'saved' | 'invalid' | 'empty';

/** Moves a guest's data into the signed-in user's profile, then deletes the guest session. */
export async function claimGuestData(code: string, userId: string): Promise<ClaimResult> {
  const sql = database();
  const codeHash = hash(code);
  const [found] = await sql.transaction([
    sql`
      select s.id, (p.session_id is not null) as has_profile
      from guest_sessions s left join guest_profiles p on p.session_id = s.id
      where s.save_code_hash = ${codeHash} and s.save_code_expires_at > now() and s.expires_at > now()`,
    sql`
      insert into relationship_profiles
        (user_id, summary, preferred_tone, conflict_preferences, support_preferences, updated_at)
      select ${userId}, p.summary, p.preferred_tone, p.conflict_preferences, p.support_preferences, now()
      from guest_sessions s join guest_profiles p on p.session_id = s.id
      where s.save_code_hash = ${codeHash} and s.save_code_expires_at > now() and s.expires_at > now()
      on conflict (user_id) do update set
        summary = excluded.summary,
        preferred_tone = excluded.preferred_tone,
        conflict_preferences = excluded.conflict_preferences,
        support_preferences = excluded.support_preferences,
        updated_at = now()`,
    sql`
      delete from guest_sessions
      where save_code_hash = ${codeHash} and save_code_expires_at > now() and expires_at > now()
        and exists (select 1 from guest_profiles p where p.session_id = guest_sessions.id)`,
  ]);
  const row = (found as { id: string; has_profile: boolean }[])[0];
  if (!row) return 'invalid';
  return row.has_profile ? 'saved' : 'empty';
}
