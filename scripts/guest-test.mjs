// End-to-end test of guest sessions and the save flow against a running server.
// Usage: node scripts/guest-test.mjs <base-url>
// Needs DATABASE_URL (to simulate expiry and check saved data). Creates one
// throwaway Neon Auth account (guest-test-<random>@example.com) and removes its
// saved profile at the end.
import { neon } from '@neondatabase/serverless';
import { randomBytes } from 'node:crypto';
import { readFileSync } from 'node:fs';

const expectedVersion = JSON.parse(readFileSync(new URL('../package.json', import.meta.url))).version;

const base = process.argv[2].replace(/\/$/, '');
const mcpUrl = `${base}/api/mcp`;
const sql = neon(process.env.DATABASE_URL);

let id = 0;
async function rpc(method, params) {
  const res = await fetch(mcpUrl, {
    method: 'POST',
    headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream' },
    body: JSON.stringify({ jsonrpc: '2.0', id: ++id, method, params }),
  });
  if (!res.ok) return { status: res.status };
  const text = await res.text();
  const data = text.includes('data:') ? text.split('\n').filter((l) => l.startsWith('data:')).map((l) => l.slice(5)).pop() : text;
  return JSON.parse(data);
}
const call = async (name, args) => {
  const r = await rpc('tools/call', { name, arguments: args });
  return r.result?.isError ? { isError: true, text: r.result.content?.[0]?.text } : (r.result?.structuredContent ?? r);
};

let failures = 0;
function check(label, ok, detail) {
  // Never print tool responses or credentials, including on failed assertions.
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}`);
  if (!ok) failures++;
}

async function submitSave(code, email, password, mode, replace) {
  const res = await fetch(`${base}/api/save`, {
    method: 'POST',
    headers: { origin: new URL(base).origin },
    body: new URLSearchParams({ code, email, password, mode, ...(replace ? { replace: 'yes' } : {}) }),
    redirect: 'manual',
  });
  return new URL(res.headers.get('location'), base).searchParams;
}

// Version and no sign-in needed
const init = await rpc('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'guest-test', version: '1' } });
check(`server reports version ${expectedVersion}`, init.result?.serverInfo?.version === expectedVersion, init.result?.serverInfo);
const list = await rpc('tools/list', {});
check('works with no sign-in, lists 7 tools', list.result?.tools?.length === 7, list);
check('every tool declares an output schema', list.result?.tools?.every((t) => t.outputSchema), list.result?.tools?.map((t) => t.name));

const g1 = await call('start_guest_session', {});
const g2 = await call('start_guest_session', {});
check('guest sessions start', typeof g1.guestKey === 'string' && g1.guestKey !== g2.guestKey, { g1, g2 });
check('tool output has no timestamps', Object.keys(g1).join() === 'guestKey', g1);
const [{ hours }] = await sql`select extract(epoch from expires_at - now()) / 3600 as hours from guest_sessions order by created_at desc limit 1`;
check('guest session expires in ~24 hours', hours > 23.9 && hours <= 24, hours);

check('scoring works', (await call('score_attachment_reflection', { anxietyTotal: 6, avoidanceTotal: 12 })).avoidance === 100);

// Two guests stay separate
await call('save_relationship_profile', { guestKey: g1.guestKey, summary: 'Guest one', preferred_tone: 'warm' });
await call('save_relationship_profile', { guestKey: g2.guestKey, summary: 'Guest two' });
const r1 = await call('get_relationship_context', { guestKey: g1.guestKey, requiredFields: ['summary', 'preferred_tone'] });
const r2 = await call('get_relationship_context', { guestKey: g2.guestKey, requiredFields: ['summary', 'preferred_tone'] });
check('guest 1 sees only own data', r1.profile?.summary === 'Guest one' && r1.profile?.preferred_tone === 'warm', r1);
check('guest 2 sees only own data', r2.profile?.summary === 'Guest two' && r2.profile?.preferred_tone === null, r2);
check('only requested fields returned', JSON.stringify(Object.keys((await call('get_relationship_context', { guestKey: g1.guestKey, requiredFields: ['summary'] })).profile)) === '["summary"]');

await call('delete_relationship_profile', { guestKey: g2.guestKey, confirmed: true });
check("guest 2's delete leaves guest 1 untouched", (await call('get_relationship_context', { guestKey: g1.guestKey, requiredFields: ['summary'] })).profile?.summary === 'Guest one');
check('guest 2 profile is gone', (await call('get_relationship_context', { guestKey: g2.guestKey, requiredFields: ['summary'] })).profile === null);
check('delete without confirmation is rejected', !!(await rpc('tools/call', { name: 'delete_relationship_profile', arguments: { guestKey: g1.guestKey, confirmed: false } })).result?.isError);

// Bad and expired keys
check('made-up guest key is rejected', (await call('get_relationship_context', { guestKey: randomBytes(32).toString('base64url'), requiredFields: ['summary'] })).isError === true);
const g3 = await call('start_guest_session', {});
await call('save_relationship_profile', { guestKey: g3.guestKey, summary: 'Will expire' });
await sql`update guest_sessions set expires_at = now() - interval '1 minute' where id in (select session_id from guest_profiles where summary = 'Will expire')`;
check('expired guest key is rejected', (await call('get_relationship_context', { guestKey: g3.guestKey, requiredFields: ['summary'] })).isError === true);
await call('start_guest_session', {}); // triggers cleanup
const leftover = await sql`select count(*)::int as n from guest_profiles where summary = 'Will expire'`;
check('expired guest data is physically deleted', leftover[0].n === 0, leftover);

// Save flow
const empty = await call('start_guest_session', {});
const emptyLink = await call('create_save_link', { guestKey: empty.guestKey });
const email = `guest-test-${randomBytes(4).toString('hex')}@example.com`;
const password = randomBytes(12).toString('hex');
const emptyCode = new URL(emptyLink.saveUrl).searchParams.get('code');
check('saving with no profile is refused politely', (await submitSave(emptyCode, email, password, 'create')).get('error') === 'nothing_to_save');

const link = await call('create_save_link', { guestKey: g1.guestKey });
check('save link is created', typeof link.saveUrl === 'string' && link.saveUrl.includes('/save?code='), link);
const code = new URL(link.saveUrl).searchParams.get('code');
const page = await (await fetch(`${base}/save?code=${code}`)).text();
check('save page loads', page.includes('Save my report'));
check('wrong password for existing account is refused', (await submitSave(code, email, 'wrong-password-123', 'signin')).get('error') === 'wrong_password');
const saved = await submitSave(code, email, password, 'signin');
check('signing in with the account saves the report', saved.get('status') === 'saved', Object.fromEntries(saved));

const stored = await sql`select summary, preferred_tone from relationship_profiles where user_id in (select id::text from neon_auth."user" where email = ${email})`;
check('profile moved into the account', stored[0]?.summary === 'Guest one' && stored[0]?.preferred_tone === 'warm', stored);
check('guest key stops working after saving', (await call('get_relationship_context', { guestKey: g1.guestKey, requiredFields: ['summary'] })).isError === true);
check('save link cannot be reused', (await submitSave(code, email, password, 'signin')).get('error') === 'link_invalid');

// A second report never silently overwrites a saved one
const g4 = await call('start_guest_session', {});
await call('save_relationship_profile', { guestKey: g4.guestKey, summary: 'Second report' });
const code4 = new URL((await call('create_save_link', { guestKey: g4.guestKey })).saveUrl).searchParams.get('code');
check('second save is refused without consent', (await submitSave(code4, email, password, 'signin')).get('error') === 'profile_exists');
const kept = await sql`select summary from relationship_profiles where user_id in (select id::text from neon_auth."user" where email = ${email})`;
check('first saved profile is untouched', kept[0]?.summary === 'Guest one', kept);
const page4 = await (await fetch(`${base}/save?code=${code4}&error=profile_exists`)).text();
check('replace checkbox shown, sign-in preselected', page4.includes('name="replace"') && /<input(?=[^>]*value="signin")(?=[^>]*checked)[^>]*>/.test(page4));
check('replacing with consent saves', (await submitSave(code4, email, password, 'signin', true)).get('status') === 'saved');
const replaced = await sql`select summary from relationship_profiles where user_id in (select id::text from neon_auth."user" where email = ${email})`;
check('profile replaced after consent', replaced[0]?.summary === 'Second report', replaced);

// A link cannot extend the guest expiry.
const near = await call('start_guest_session', {});
const { createHash } = await import('node:crypto');
const nearHash = createHash('sha256').update(near.guestKey).digest('hex');
await sql`update guest_sessions set expires_at = now() + interval '5 minutes' where key_hash = ${nearHash}`;
const [before] = await sql`select expires_at from guest_sessions where key_hash = ${nearHash}`;
await call('create_save_link', { guestKey: near.guestKey });
const [after] = await sql`select expires_at, save_code_expires_at from guest_sessions where key_hash = ${nearHash}`;
check('save links never extend guest access', +new Date(before.expires_at) === +new Date(after.expires_at) && +new Date(after.save_code_expires_at) <= +new Date(after.expires_at));
await sql`delete from guest_sessions where key_hash = ${nearHash}`;

// Saved-profile management: use the same throwaway account.
const account = async (args, origin = new URL(base).origin) => {
  const res = await fetch(`${base}/api/account`, { method:'POST', headers:{origin,'content-type':'application/json'}, body:JSON.stringify(args) });
  return {status:res.status, body:await res.json(), cache:res.headers.get('cache-control')};
};
// Neon Auth allows about 4 sign-ins per 10 seconds per IP; the save flow above used them up.
await new Promise((r) => setTimeout(r, 11000));
const denied = await account({action:'view',email,password}, 'https://example.invalid');
check('account API rejects cross-origin requests', denied.status === 403);
check('account deletion requires explicit confirmation', (await account({action:'delete_profile',email,password,confirmed:false})).status === 400);
const viewed = await account({action:'view',email,password});
check('reauthenticated account views saved report', viewed.status === 200 && viewed.body.profile?.summary === 'Second report' && viewed.cache?.includes('no-store'));
check('account route rejects wrong password', (await account({action:'view',email,password:'wrong-password-123'})).status === 401);
check('confirmed profile deletion works', (await account({action:'delete_profile',email,password,confirmed:true})).body.deleted === true);
check('deleted report is no longer visible', (await account({action:'view',email,password})).body.profile === null);
check('account closure rejects wrong password', (await account({action:'request_account_deletion',email,password:'wrong-password-123',confirmed:true})).status === 401);
check('account route limits repeated attempts per email', (await account({action:'view',email,password})).status === 429);
await new Promise((r) => setTimeout(r, (61 - new Date().getUTCSeconds()) * 1000)); // next rate-limit window
check('account closure request is accepted', (await account({action:'request_account_deletion',email,password,confirmed:true})).body.deletionRequested === true);
const gClosed = await call('start_guest_session', {});
await call('save_relationship_profile', { guestKey: gClosed.guestKey, summary: 'After closure' });
const closedCode = new URL((await call('create_save_link', { guestKey: gClosed.guestKey })).saveUrl).searchParams.get('code');
check('closed account cannot receive new saves', (await submitSave(closedCode, email, password, 'signin')).get('error') === 'link_invalid');
await call('delete_relationship_profile', { guestKey: gClosed.guestKey, confirmed: true });

// Cleanup job is protected
check('cleanup job rejects calls without the secret', (await fetch(`${base}/api/cleanup`)).status === 401);
check('unknown error codes in the URL show no message', !(await (await fetch(`${base}/save?code=x&error=${encodeURIComponent('Call 555-0100')}`)).text()).includes('role="alert"'));

// Cleanup test data
await sql`delete from relationship_profiles where user_id in (select id::text from neon_auth."user" where email = ${email})`;
// Remove the sign-in account itself with: neon neon-auth user delete <id> (see account-closure-runbook.md).
await sql`delete from account_deletion_requests where user_id in (select id::text from neon_auth."user" where email = ${email})`;
await call('delete_relationship_profile', { guestKey: g2.guestKey, confirmed: true });
console.log(`\ntest account: ${email}`);
console.log(failures ? `${failures} FAILED` : 'ALL PASSED');
process.exit(failures ? 1 : 0);
