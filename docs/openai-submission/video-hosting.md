# Reviewer recording

Record actual ChatGPT plugin execution against the release candidate, using fictional data. Do not expose guest keys, passwords, save codes or real relationship details. Record the five positive cases in security-review.md and show the observed results; do not simulate success. Use captions or narration. If OAuth is introduced, record the final sign-in flow and provide reviewer access separately.

Host the finished MP4 on a public HTTPS URL (for example public object storage). Set REVIEW_VIDEO_URL to the direct MP4 URL; alternatively use public/review/walkthrough.mp4 and set the variable to its absolute deployed HTTPS URL. The /review page is a player, not an upload endpoint. Verify anonymous playback in a private browser after owner-approved deployment. Enter the accessible recording URL in Metadata & Skills > Review information > Review details, or extensions.com.openai.review.demo_recording_url in the next plugin ZIP. Do not submit the placeholder page.

No deployment or tag is authorized by this change. Reference: https://developers.openai.com/plugins/deploy/submission
