import { supportEmail } from '@/lib/support';
export const dynamic = 'force-dynamic';
export default function SupportPage() {
  const email = supportEmail();
  return <main style={{maxWidth:760,margin:'48px auto',padding:24}}>
    <h1>Attachment OS support</h1>
    <p>For help with your account, privacy requests or deletion of saved data, contact support. Never send passwords, guest keys or save codes.</p>
    {email ? <p><a href={'mailto:'+email}>{email}</a></p> : <p>Support contact is temporarily unavailable. Please try again later.</p>}
    <p>Attachment OS is educational, not therapy or diagnosis.</p>
    <p><a href="/privacy">Privacy</a> · <a href="/terms">Terms</a></p>
  </main>;
}
