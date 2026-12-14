# Account closure — operator runbook (release candidate)

Migration 005 is additive. Apply only after staging verification and owner approval. The authenticated account action requests closure and immediately deletes the saved profile in one transaction; the same user lock fences future guest claims. It does not yet remove Neon Auth identities automatically. Do not present the queue as completed account deletion.

## Operator process
1. Check the production queue at an agreed operational cadence, with a least-privilege operator connection: SELECT user_id, requested_at FROM public.account_deletion_requests ORDER BY requested_at;
2. Confirm project and branch explicitly in Neon. Use the documented Neon Auth user deletion command for the exact queued user ID: neon neon-auth user delete <user-id> --project-id <project-id> --branch <branch>. Never run against a guessed branch or a nonqueued account. Do not copy identifiers to external logs.
3. Verify the provider user and sessions are gone and the saved profile remains absent. Do not remove a pending request if the provider operation fails. Retry after resolving the failure.
4. After the provider deletion is verified and the maximum outstanding application request/token lifetime has elapsed, remove the queue row with a parameterized query under the same user advisory lock. Establish and document a bounded retention period for completed requests; do not keep identifiers indefinitely.
5. Verify backups and provider retention policy, and establish a support SLA and owner before public launch.

The CLI is documented in https://github.com/neondatabase/website/blob/main/content/docs/cli/neon-auth.md. No management API key is placed in the web application. The operator must test CLI permissions and actual account/session deletion in staging first. Future OAuth must also enforce the closure fence, token revocation and expiry.

## Staging acceptance
- Request closure with correct credentials and explicit confirmation; profile gone and request queued.
- Incorrect credentials or missing confirmation cannot queue closure.
- A live guest save code cannot repopulate the closed profile.
- Repeat closure is idempotent; another account remains unaffected.
- Complete the provider operation against a disposable staging user; confirm login fails and sessions are revoked; remove queue data after the verified grace period.
