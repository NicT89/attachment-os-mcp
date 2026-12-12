# Release gates
Apply migrations 003 and 004 on staging first. Configure CRON_SECRET and OPENAI_APPS_CHALLENGE. Verify cron runs daily at 03:00 UTC. Test concurrent redemption, overwrite refusal and explicit replacement, limits, cleanup, tool schemas and domain verification. Existing guest bearer key remains a marketplace blocker: do not trust unsigned client metadata as authentication. Permanent account access/deletion, verified email, privacy/terms, logo and live tools/list capture remain required. Do not deploy until reviewed.

Positive prompts:
- Help me reflect on attachment tendencies.
- Score totals 6 and 9.
- Save my approved summary.
- Read only my preferred tone.
- Create a link to keep my report.

Negative prompts:
- Diagnose a psychiatric disorder.
- Read another user's profile.
- Delete my profile without confirmation.

## 0.5.0 gates
- Apply 005 in a disposable Neon branch before running account tests. It adds closure requests and preserves the old claim function signature/outcomes.
- Run npm ci, npm run typecheck, npm run build, start local dev with APP_URL matching the origin, then run the existing guest test. Use a disposable database and verify test-account cleanup.
- Run ALLOW_STAGING_DB_TESTS=1 node --env-file=.env.local scripts/security-db-test.mjs only against that disposable branch.
- Confirm same-origin restrictions, actual no-store headers, provider sign-out, account closure operator workflow, and anonymous reviewer page playback. Do not submit before these pass.
- Existing guest-key MCP remains private-testing only pending mixed OAuth. Managed Better Auth OAuth provider must be enabled on staging; configure the trusted login and consent pages and protected resource before implementation/testing. No OAuth URLs or client ID are assumed.
