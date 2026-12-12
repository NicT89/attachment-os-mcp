import { z } from 'zod';
import { appUrl } from '@/lib/app-url';
import { database } from '@/lib/db';
import { signInOrUp } from '@/lib/neon-auth';
import { allowRequest } from '@/lib/rate-limit';

export const runtime = 'nodejs';
const credentials = { email: z.string().trim().email().max(254), password: z.string().min(1).max(1024) };
const input = z.discriminatedUnion('action', [
  z.strictObject({ ...credentials, action: z.literal('view') }),
  z.strictObject({ ...credentials, action: z.literal('delete_profile'), confirmed: z.literal(true) }),
  z.strictObject({ ...credentials, action: z.literal('request_account_deletion'), confirmed: z.literal(true) }),
]);
const respond = (body: object, status = 200) => Response.json(body, { status, headers: { 'Cache-Control': 'private, no-store', 'Referrer-Policy': 'no-referrer' } });

export async function POST(request: Request) {
  // The browser never receives a session token. Every operation reauthenticates.
  if (request.headers.get('origin') !== new URL(appUrl()).origin) return respond({ error: 'Forbidden.' }, 403);
  if (request.headers.get('content-type')?.split(';')[0].trim() !== 'application/json') return respond({ error: 'Invalid request.' }, 415);
  try {
    const body = await request.text();
    if (body.length > 4096) return respond({ error: 'Invalid request.' }, 400);
    let json: unknown;
    try { json = JSON.parse(body); } catch { return respond({ error: 'Invalid request.' }, 400); }
    const parsed = input.safeParse(json);
    if (!parsed.success) return respond({ error: 'Check the fields and confirm deletion if requested.' }, 400);
    const { email, password, action } = parsed.data;
    if (!await allowRequest('account-global', 'global', 120) || !await allowRequest('account-email', email.toLowerCase(), 5))
      return respond({ error: 'Too many attempts. Try again in a minute.' }, 429);
    const account = await signInOrUp('signin', email, password);
    if ('error' in account) return respond({ error: 'Could not authenticate. Check your credentials.' }, 401);
    const sql = database();
    if (action === 'request_account_deletion') {
      await sql`select public.request_account_deletion(${account.userId})`;
      return respond({ deletionRequested: true });
    }
    const pending = await sql`select 1 from account_deletion_requests where user_id = ${account.userId}`;
    if (pending.length) return respond({ profile: null, deletionRequested: true });
    if (action === 'delete_profile') {
      await sql`delete from relationship_profiles where user_id = ${account.userId}`;
      return respond({ deleted: true });
    }
    const rows = await sql`select summary, preferred_tone, conflict_preferences, support_preferences, updated_at
      from relationship_profiles where user_id = ${account.userId}`;
    return respond({ profile: rows[0] ?? null });
  } catch {
    return respond({ error: 'Unable to complete the request. Please try again.' }, 500);
  }
}
