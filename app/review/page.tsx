export const dynamic = 'force-dynamic';

export default function ReviewPage() {
  const configured = process.env.REVIEW_VIDEO_URL;
  let video: string | undefined;
  try {
    const url = new URL(configured ?? '');
    if (url.protocol === 'https:' && !url.username && !url.password) video = url.href;
  } catch { /* No recording configured yet. */ }
  return <main style={{maxWidth: 760, margin: '48px auto', padding: 24}}>
    <h1>Attachment OS reviewer walkthrough</h1>
    <p>Educational attachment reflection, not therapy or diagnosis. The demonstration uses fictional data.</p>
    {video ? <><video controls preload="metadata" src={video} style={{width:'100%'}} /><p><a href={video}>Open recording directly</a></p></> : <p>Recording not yet available. This page is not ready for submission.</p>}
    <h2>Demonstration coverage</h2>
    <ol><li>Start a reflection.</li><li>Calculate scores.</li><li>Approve and save a sample profile.</li><li>Retrieve only preferred tone.</li><li>Create an account save link.</li></ol>
    <p><a href="/privacy">Privacy</a> · <a href="/terms">Terms</a></p>
  </main>;
}
