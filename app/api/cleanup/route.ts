import { database } from '@/lib/db';
import { timingSafeEqual } from 'node:crypto';
export const runtime = 'nodejs';
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  const actual = Buffer.from(request.headers.get('authorization') ?? '');
  const expected = Buffer.from('Bearer ' + (secret ?? ''));
  if (!secret || actual.length !== expected.length || !timingSafeEqual(actual, expected)) return new Response('Unauthorized', {status:401});
  const sql = database();
  await sql.transaction([
    sql`delete from practice_plans where expires_at <= now()`,
    sql`delete from guest_sessions where expires_at <= now()`,
    sql`delete from request_limits where window_start < now() - interval '1 day'`
  ]);
  return Response.json({ok:true});
}
