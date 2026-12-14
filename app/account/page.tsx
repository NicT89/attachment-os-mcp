import AccountForm from './account-form';
export const dynamic = 'force-dynamic';
export const metadata = { title: 'Manage your report · Attachment OS' };
export default function AccountPage() {
  return <main><h1>Manage your saved report</h1><p>Sign in with the account you used to save your report. We ask for your password each time you access or delete your profile.</p><AccountForm/><h2>Delete your entire account</h2><p>Profile deletion removes the saved reflection, not the sign-in account. Choose Request entire-account deletion above to remove your saved profile and submit an authenticated closure request. Sign-in account removal is completed by support; the request is not immediate account deletion.</p><p>Deleting your report does not delete your ChatGPT conversation history.</p></main>;
}
