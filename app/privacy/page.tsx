import { supportEmail } from '@/lib/support';
export const dynamic = 'force-dynamic';
export default function PrivacyPage() {
  return <main><h1>Attachment OS Privacy Policy — draft</h1>
    <p>Attachment OS is operated by Launch99 Agency. It provides educational reflection, not therapy or diagnosis.</p>
    <h2>Data we process</h2><p>Questionnaire totals are used to calculate scores. If you approve saving a guest profile, we store your summary and any tone, conflict and support preferences you provide. Avoid including identifying or sensitive details about other people.</p>
    <h2>Retention</h2><p>Unsaved guest access expires after 24 hours. Save links cannot extend access; expired records are removed by scheduled daily cleanup. You can request deletion of the guest profile in the plugin. ChatGPT conversation history is managed separately by OpenAI.</p>
    <p>If you choose to keep your report, we retain your approved profile, account identifier and update time until deletion is requested. Neon Auth processes account email and credentials. Vercel hosts the service and Neon stores account and profile data.</p>
    <h2>Deletion and access</h2><p>Use <a href="/account">My report</a> to view, export or delete a saved profile after reauthentication. You can also request entire-account deletion there. This deletes the saved profile and stores a minimal account identifier and request time for support to finish removing the sign-in account. The operator process and contact must be verified before launch.</p>
    <h2>Contact</h2><p>{supportEmail() ? <a href={'mailto:'+supportEmail()}>{supportEmail()}</a> : 'Contact pending owner confirmation.'} This draft requires review before publication.</p>
  </main>;
}
