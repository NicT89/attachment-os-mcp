'use client';
import { useState, type FormEvent } from 'react';

type Profile = { summary: string; preferred_tone: string | null; conflict_preferences: string | null; support_preferences: string | null; updated_at: string };
const labels = { summary: 'Summary', preferred_tone: 'Preferred tone', conflict_preferences: 'Conflict preferences', support_preferences: 'Support preferences' } as const;

export default function AccountForm() {
  const [action, setAction] = useState<'view' | 'delete_profile' | 'request_account_deletion'>('view');
  const [profile, setProfile] = useState<Profile | null>(null);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setBusy(true); setMessage(''); setProfile(null);
    try {
      const response = await fetch('/api/account', { method: 'POST', cache: 'no-store', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action, email: data.get('email'), password: data.get('password'), ...(action !== 'view' ? { confirmed } : {}) }) });
      const result = await response.json();
      if (!response.ok) { setMessage(result.error ?? 'Request failed.'); return; }
      if (result.deletionRequested) setMessage('Your saved profile is removed and account deletion has been requested. Sign-in removal is pending support processing.');
      else if (action === 'delete_profile') setMessage('Your saved profile has been deleted. Your sign-in account remains.');
      else { setProfile(result.profile); if (!result.profile) setMessage('No saved profile was found.'); }
    } catch { setMessage('Request failed. Please try again.'); }
    finally { const field = form.elements.namedItem('password') as HTMLInputElement; field.value = ''; setConfirmed(false); setBusy(false); }
  }
  function exportProfile() {
    if (!profile) return;
    const url = URL.createObjectURL(new Blob([JSON.stringify(profile, null, 2)], { type: 'application/json' }));
    const link = document.createElement('a'); link.href = url; link.download = 'attachment-os-profile.json'; link.click(); URL.revokeObjectURL(url);
  }
  return <><form onSubmit={submit}>
    <fieldset disabled={busy} style={{border:0,padding:0}}>
      <label style={{display:'block'}}>Email <input name="email" type="email" autoComplete="email" required maxLength={254}/></label>
      <label style={{display:'block'}}>Password <input name="password" type="password" autoComplete="current-password" required maxLength={1024}/></label>
      <label style={{display:'block'}}>Action <select value={action} onChange={e=>{setAction(e.target.value as typeof action);setConfirmed(false);setProfile(null);setMessage('');}}><option value="view">View saved profile</option><option value="delete_profile">Delete saved profile</option><option value="request_account_deletion">Request entire-account deletion</option></select></label>
      {action !== 'view' && <label style={{display:'block'}}><input type="checkbox" checked={confirmed} onChange={e=>setConfirmed(e.target.checked)} required/> {action === 'delete_profile' ? 'Permanently delete my saved profile.' : 'Delete my saved profile now and request deletion of my sign-in account.'}</label>}
      <button type="submit" disabled={busy || (action !== 'view' && !confirmed)}>{busy ? 'Processing…' : action === 'view' ? 'View profile' : action === 'delete_profile' ? 'Delete profile' : 'Request account deletion'}</button>
    </fieldset>
  </form><p role="status">{message}</p>
  {profile && <section><h2>Your saved profile</h2><dl>{Object.entries(labels).map(([key,label])=><div key={key}><dt><strong>{label}</strong></dt><dd>{profile[key as keyof typeof labels] ?? 'Not provided'}</dd></div>)}</dl><button type="button" onClick={exportProfile}>Export JSON</button>{' '}<button type="button" onClick={()=>setProfile(null)}>Hide profile</button></section>}</>;
}
