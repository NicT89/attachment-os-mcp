import { neon } from '@neondatabase/serverless';

/**
 * Neon connects as the database owner, so row-level privacy is enforced here:
 * every query in this app must filter on the verified user id.
 */
export function database() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error('DATABASE_URL is not set.');
  return neon(url);
}
