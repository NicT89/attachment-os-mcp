import { claimGuestData } from '@/lib/guest';
import { signInOrUp } from '@/lib/neon-auth';
import type { SaveError } from '@/lib/save-errors';

export const runtime = 'nodejs';

/** Handles the save form: create an account (or sign in), then move the guest's data into it. */
export async function POST(request: Request) {
  const form = await request.formData();
  const code = String(form.get('code') ?? '');
  const email = String(form.get('email') ?? '').trim();
  const password = String(form.get('password') ?? '');
  const mode = form.get('mode') === 'signin' ? 'signin' : 'create';

  const back = (error: SaveError) =>
    Response.redirect(new URL(`/save?${new URLSearchParams({ code, error })}`, request.url), 303);

  if (!code) return back('missing_code');
  if (!email || !password) return back('missing_fields');

  try {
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
