import { supportEmail } from '@/lib/support';
export const dynamic = 'force-dynamic';
export default function TermsPage() {
  return <main><h1>Attachment OS Terms of Use — draft</h1>
    <p>Attachment OS, operated by Launch99 Agency, offers educational relationship reflection. It is not therapy, a clinical assessment, a diagnosis or emergency support. Consult a qualified professional for clinical advice.</p>
    <h2>Use</h2><p>Use the service lawfully and only with information you are entitled to share. Do not attempt to access another person's profile or share private guest keys or save links.</p>
    <h2>Accounts and data</h2><p>Saving a report is optional. Guest access expires after 24 hours, with physical deletion during daily cleanup. Saved profiles remain until deletion is requested. See the <a href="/privacy">privacy policy</a> for details.</p>
    <h2>Availability</h2><p>Results are educational estimates and may be incomplete or inaccurate. The service may change or be unavailable. Do not rely on it for medical or safety decisions.</p>
    <h2>Contact</h2><p>{supportEmail() ? <a href={'mailto:'+supportEmail()}>{supportEmail()}</a> : 'Contact pending owner confirmation.'} This draft requires review before publication.</p>
  </main>;
}
