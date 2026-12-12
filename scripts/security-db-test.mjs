// Destructive only to synthetic rows in a disposable staging branch.
// Run: ALLOW_STAGING_DB_TESTS=1 node --env-file=.env.local scripts/security-db-test.mjs
import { neon } from '@neondatabase/serverless';
import { randomBytes, createHash } from 'node:crypto';
import assert from 'node:assert/strict';
if (process.env.ALLOW_STAGING_DB_TESTS !== '1' || !process.env.DATABASE_URL) throw new Error('Use a disposable staging DB and explicitly opt in.');
const sql = neon(process.env.DATABASE_URL);
const hash = value => createHash('sha256').update(value).digest('hex');
const random = () => randomBytes(32).toString('hex');
const users = ['security-test-'+random(),'security-test-'+random()];
const ids = [];
async function guest(summary) {
  const key = hash(random()), code = hash(random());
  const [row] = await sql`insert into guest_sessions(key_hash,save_code_hash,save_code_expires_at)
    values(${key},${code},now()+interval '10 minutes') returning id`;
  ids.push(row.id);
  await sql`insert into guest_profiles(session_id,summary) values(${row.id},${summary})`;
  return code;
}
async function claim(code,user,replace=false) {
  const [row] = await sql`select public.claim_guest_profile(${code},${user},${replace}) as outcome`;
  return row.outcome;
}
try {
  const code = await guest('synthetic first profile');
  const results = await Promise.all(users.map(user=>claim(code,user)));
  assert.deepEqual([...results].sort(), ['invalid','saved']);
  const winner = users[results.indexOf('saved')], other = users[results.indexOf('invalid')];
  const otherCode = await guest('synthetic second profile');
  assert.equal(await claim(otherCode,other), 'saved');
  const replacement = await guest('synthetic replacement');
  assert.equal(await claim(replacement,winner), 'exists');
  assert.equal(await claim(replacement,winner,true), 'saved');
  await sql`select public.request_account_deletion(${winner})`;
  await sql`select public.request_account_deletion(${winner})`;
  const pending = await sql`select user_id from account_deletion_requests where user_id=${winner}`;
  assert.equal(pending.length,1);
  const blocked = await guest('synthetic blocked profile');
  assert.equal(await claim(blocked,winner,true),'invalid');
  const profiles = await sql`select user_id,summary from relationship_profiles where user_id=${winner} or user_id=${other}`;
  assert.equal(profiles.length,1);
  assert.equal(profiles[0].user_id,other);
  assert.equal(profiles[0].summary,'synthetic second profile');
  console.log('ALL PASSED: concurrent claim, overwrite consent, idempotent closure, save fence and isolation');
} finally {
  for (const id of ids) await sql`delete from guest_sessions where id=${id}`;
  for (const user of users) {
    await sql`delete from relationship_profiles where user_id=${user}`;
    await sql`delete from account_deletion_requests where user_id=${user}`;
  }
}
