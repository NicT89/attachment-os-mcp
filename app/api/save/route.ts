import { appUrl } from '@/lib/app-url';
import { claimGuestData, isSaveCodeLive } from '@/lib/guest';
import { signInOrUp } from '@/lib/neon-auth';
import type { SaveError } from '@/lib/save-errors';

export const runtime = 'nodejs';

/** Handles the save form: create an account (or sign in), then move the guest's data into it. */
export async function POST(request: Request) {
  if (request.headers.get('origin') !== new URL(appUrl()).origin) return new Response('Forbidden', { status: 403, headers: { 'Cache-Control': 'no-store' } });
  const form = await request.formData();
  const code = String(form.get('code') ?? '');
  const email = String(form.get('email') ?? '').trim();
  const password = String(form.get('password') ?? '');
  const mode = form.get('mode') === 'signin' ? 'signin' : 'create';

  const back = (error: SaveError) =>
    Response.redirect(new URL(`/save?${new URLSearchParams({ code, error })}`, request.url), 303);

  if (!code) return back('missing_code');
  if (code.length > 100) return back('link_invalid');
  if (!email || !password || email.length > 254 || password.length > 1024) return back('missing_fields');

  try {
    if (!await isSaveCodeLive(code)) return back('link_invalid');
    const account = await signInOrUp(mode, email, password);
    if ('error' in account) return back(account.error);

    const outcome = await claimGuestData(code, account.userId, form.get('replace') === 'yes');
    if (outcome === 'invalid') return back('link_invalid');
    if (outcome === 'exists') return back('profile_exists');
    if (outcome === 'empty') return back('nothing_to_save');
    return Response.redirect(new URL('/save?status=saved', request.url), 303);
  } catch {
    return back('unknown');
  }
}
