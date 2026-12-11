import { database } from '@/lib/db';
import { createHash } from 'node:crypto';
export async function allowRequest(scope: string, key: string, limit: number) {
  const bucket = scope + ':' + createHash('sha256').update(key).digest('hex');
  const rows = await database()`
    insert into request_limits(bucket,window_start,hits)
    values (${bucket},date_trunc('minute',now()),1)
    on conflict(bucket,window_start) do update set hits=request_limits.hits+1
    where request_limits.hits < ${limit}
    returning hits` as {hits:number}[];
  return rows.length > 0;
}
