import { saveErrorMessages } from '@/lib/save-errors';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Save your report · Attachment OS' };

const box = { maxWidth: 420, margin: '64px auto', padding: 24, fontFamily: 'system-ui, sans-serif', lineHeight: 1.5 } as const;
const field = { display: 'block', width: '100%', padding: 8, margin: '4px 0 16px', fontSize: 16, boxSizing: 'border-box' } as const;

export default async function SavePage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? '';
  const code = one(params.code);
  const errorKey = one(params.error);
  const error = Object.hasOwn(saveErrorMessages, errorKey)
    ? saveErrorMessages[errorKey as keyof typeof saveErrorMessages]
    : undefined;
  // A returning user who already has a saved profile must sign in, not create an account.
  const returning = errorKey === 'profile_exists' || errorKey === 'account_exists' || errorKey === 'wrong_password';

  if (one(params.status) === 'saved') {
    return (
      <main style={box}>
        <h1>Your report is saved</h1>
        <p>Your profile is now stored in your account. You can <a href="/account">manage your saved report</a> or close this page.</p>
      </main>
    );
  }

  if (!code) {
    return (
      <main style={box}>
        <h1>Save your report</h1>
        <p>This page needs a save link. Ask the assistant to create one for you.</p>
      </main>
    );
  }

  return (
    <main style={box}>
      <h1>Save your report</h1>
      <p>Create a free account, or sign in, to keep your profile. Unsaved guest access expires after 24 hours; expired records are removed by daily cleanup.</p>
      {error && (
        <p role="alert" style={{ color: '#b00020' }}>
          {error}
        </p>
      )}
      <form method="post" action="/api/save">
        <input type="hidden" name="code" value={code} />
        <label>
          Email
          <input style={field} type="email" name="email" autoComplete="email" required />
        </label>
        <label>
          Password
          <input style={field} type="password" name="password" autoComplete={returning ? 'current-password' : 'new-password'} minLength={8} required />
        </label>
        <fieldset style={{ border: 0, padding: 0, margin: '0 0 16px' }}>
          <label>
            <input type="radio" name="mode" value="create" defaultChecked={!returning} /> Create a new account
          </label>
          <br />
          <label>
            <input type="radio" name="mode" value="signin" defaultChecked={returning} /> I already have an account
          </label>
        </fieldset>
        {errorKey === 'profile_exists' && (
          <label style={{ display: 'block', marginBottom: 16 }}>
            <input type="checkbox" name="replace" value="yes" /> Replace my existing saved profile with this report.
          </label>
        )}
        <button type="submit" style={{ padding: '10px 16px', fontSize: 16 }}>
          Save my report
        </button>
      </form>
    </main>
  );
}
