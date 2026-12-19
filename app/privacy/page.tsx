import { supportEmail } from '@/lib/support';
export const dynamic = 'force-dynamic';
export default function PrivacyPage() {
  return <main><h1>Attachment OS Privacy Policy</h1>
    <p>Attachment OS is operated by Launch99 Agency. It provides educational reflection, not therapy or diagnosis.</p>
    <h2>Before you start</h2>
    <p>This reflection is for people aged 13 and up. If you are under 13, do not use it or submit personal information. You can use a fictional example, skip questions or stop. Leave out names, schools, addresses, contact details and private messages. If you feel unsafe, pause and talk to someone you trust, such as a trusted adult or school counselor.</p>
    <h2>Quiz and report</h2>
    <p>The interactive quiz keeps individual answers, follow-up choices, guide edits and journal notes in the open view. For scoring in ChatGPT, the component sends two totals to Attachment OS. The standalone browser quiz calculates scores locally. Neither path automatically creates a profile. Closing the view can lose unsaved work.</p>
    <h2>What goes to ChatGPT</h2>
    <p>You can view your report without sharing individual answers. Share answers with ChatGPT sends the reviewed answers, follow-up choices and scores to your conversation for further discussion. Share completed days sends a separate one-time snapshot of completed day numbers. It excludes notes, choices and recovery codes. Future changes require a new share.</p>
    <p>Anything you type or say directly in ChatGPT, including in Voice, is part of that conversation. OpenAI manages its retention and deletion through your ChatGPT settings. Deleting an Attachment OS plan or profile does not delete your chats.</p>
    <h2>Optional browser speech</h2>
    <p>When you use speech controls, your browser or device may send audio for transcription or displayed text for playback to its speech provider. Its privacy settings and retention rules apply. Attachment OS does not receive audio on its servers. You can use buttons instead. A spoken choice needs confirmation.</p>
    <h2>Optional plan sync</h2>
    <p>Save progress across sessions requires your agreement. To resume a plan across devices we store ordered practice identifiers, completed days, an expiry time and a hash of the recovery code for 45 days from creation. Practice choices may reveal personal preferences. The saved plan excludes raw answers, notes, guide edits and account identifiers.</p>
    <p>Anyone with the code can view, change or delete the plan. Enter it only in the recovery field. Checkmarks sync while connected. Disconnect stops future updates from that view and leaves the saved copy intact. Use Remove saved plan and confirm to delete it early. At expiry access ends and scheduled daily cleanup removes the record.</p>
    <h2>Optional profiles and retention</h2>
    <p>With your approval we store your reviewed summary and any selected tone, conflict and support preferences to personalize later conversations. A guest session uses a private key. Guest access expires after 24 hours and daily cleanup removes expired guest data. A save link does not extend guest access. You can request guest profile deletion in the plugin.</p>
    <p>To limit abuse we store hashed request buckets, minute windows and request counts. Daily cleanup removes windows older than one day.</p>
    <p>If you choose to keep your report, we retain your approved profile, account identifier and update time until deletion is requested. Neon Auth processes account email and credentials. Vercel hosts the service and Neon stores account and profile data.</p>
    <h2>Deletion and access</h2><p>Use <a href="/account">My report</a> to view, export or delete a saved profile after reauthentication. You can also request entire-account deletion there. This deletes the saved profile and stores a minimal account identifier and request time for support to finish removing the sign-in account. Support completes account removal within 30 days of the request and does not keep the request record longer than needed to confirm removal.</p>
    <h2>Accounts</h2><p>Creating an account needs only an email address and password. We do not send verification emails, so use an address you control.</p>
    <h2>Contact</h2><p>Questions or privacy requests: {supportEmail() ? <a href={'mailto:'+supportEmail()}>{supportEmail()}</a> : 'see the support page'}. Never send passwords, guest keys or save links.</p>
  </main>;
}
