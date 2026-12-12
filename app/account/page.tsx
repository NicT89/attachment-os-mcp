import AccountForm from './account-form';
export const dynamic = 'force-dynamic';
export const metadata = { title: 'Manage your report · Attachment OS' };
export default function AccountPage() {
  return <main><h1>Manage your saved report</h1><p>Sign in with the account you used to save your report. We ask for your password each time you access or delete your profile.</p><AccountForm/><h2>Delete your entire account</h2><p>Profile deletion removes the saved reflection, not the sign-in account. Contact <a href="/support">support</a> for account deletion. Self-service account deletion is not yet available.</p><p>Deleting your report does not delete your ChatGPT conversation history.</p></main>;
}
