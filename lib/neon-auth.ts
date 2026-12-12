import { appUrl } from '@/lib/app-url';
import { verifyNeonAuthToken } from '@/lib/auth';
import type { SaveError } from '@/lib/save-errors';

export type AccountResult = { userId: string } | { error: SaveError };

/**
 * Creates an account or signs in with Neon Auth from the server, then returns the
 * verified user id. Neon Auth only accepts requests from trusted origins, so the
 * app's own address is sent as the Origin (it must be on Neon Auth's trusted domains).
 */
export async function signInOrUp(mode: 'create' | 'signin', email: string, password: string): Promise<AccountResult> {
  const base = process.env.NEON_AUTH_BASE_URL;
  if (!base) throw new Error('NEON_AUTH_BASE_URL is not set.');

  const path = mode === 'create' ? 'sign-up/email' : 'sign-in/email';
  const body = mode === 'create' ? { email, password, name: email.split('@')[0] } : { email, password };
  const res = await fetch(`${base}/${path}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', origin: appUrl() },
    body: JSON.stringify(body),
    cache: 'no-store',
  });

  if (!res.ok) {
    const { code } = (await res.json().catch(() => ({}))) as { code?: string };
    if (code === 'USER_ALREADY_EXISTS' || code === 'USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL')
      return { error: 'account_exists' };
    if (code === 'INVALID_EMAIL_OR_PASSWORD') return { error: 'wrong_password' };
    if (code === 'PASSWORD_TOO_SHORT') return { error: 'password_short' };
    return { error: 'signin_failed' };
  }

  const cookie = res.headers.getSetCookie().map((c) => c.split(';')[0]).join('; ');
  if (!cookie) return { error: 'signin_failed' };
  try {
    const tokenRes = await fetch(`${base}/token`, { headers: { cookie, origin: appUrl() }, cache: 'no-store' });
    const { token } = (await tokenRes.json().catch(() => ({}))) as { token?: string };
    const userId = token ? await verifyNeonAuthToken(token) : undefined;
    return userId ? { userId } : { error: 'signin_failed' };
  } finally {
    // These server-side credentials are used for one operation only. End the
    // temporary provider session; the browser is never given its cookie.
    await fetch(`${base}/sign-out`, { method: 'POST', headers: { cookie, origin: appUrl(), 'content-type': 'application/json' }, body: '{}', cache: 'no-store' }).catch(() => undefined);
  }
}
