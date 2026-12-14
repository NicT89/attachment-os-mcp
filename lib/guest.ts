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

/** Creates a one-time save code capped by the original guest expiry. */
export async function createSaveCode(sessionId: string) {
  const code = secret();
  const rows = (await database()`
    update guest_sessions set
      save_code_hash = ${hash(code)},
      save_code_expires_at = least(expires_at, now() + interval '1 hour')
    where id = ${sessionId} and expires_at > now()
    returning save_code_expires_at`) as { save_code_expires_at: Date }[];
  if (!rows[0]) return undefined;
  return { code, expiresAt: new Date(rows[0].save_code_expires_at).toISOString() };
}

/** Preflight only: the claim function still checks and locks atomically. */
export async function isSaveCodeLive(code: string) {
  const rows = await database()`select 1 from guest_sessions
    where save_code_hash = ${hash(code)}
      and expires_at > now() and save_code_expires_at > now()`;
  return rows.length > 0;
}

export type ClaimResult = 'saved' | 'invalid' | 'empty' | 'exists';

export async function claimGuestData(code: string, userId: string, replace = false): Promise<ClaimResult> {
  const rows = await database()`select public.claim_guest_profile(${hash(code)}, ${userId}, ${replace}) as outcome` as { outcome: ClaimResult }[];
  return rows[0].outcome;
}
