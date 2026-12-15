> **Decision (2026-12-15, owner):** launch without OAuth and without email
> verification. ChatGPT uses guest sessions only; saved profiles are managed on
> the website at `/account`. If OAuth is needed later, use the Neon Auth OAuth
> Provider plugin (Neon Console → Auth), which supports MCP servers.

# Proposal: saved account management and authentication

Status: proposal only; no deployment or migration authorized.

- Add /account with Neon Auth sign-in, verified email, secure HttpOnly SameSite cookies and server-side session verification. Never accept a user ID from the browser as authority.
- Read only the profile belonging to the verified subject. Return no-store responses. Provide view, export and delete-profile actions. Require explicit confirmation and CSRF protection for mutations.
- Account deletion requires recent authentication and confirmation. Delete the profile and revoke sessions; use the supported Neon Auth account deletion API. Handle partial failures with an idempotent retry process and verify backup retention. Do not promise deletion until implemented and tested.
- Until self-service ships, establish a verified operator-assisted deletion channel and identity verification procedure.
- Prefer mixed OAuth 2.1: anonymous questionnaire/scoring, OAuth for profile reads/writes/deletion. Validate issuer, audience, expiry, scopes and subject on every protected request; implement discovery and PKCE. Never trust unsigned OpenAI metadata or model-supplied bearer keys as user identity.
- Guest keys are random and hashed at rest but exposed in tool arguments/results. OpenAI recommends authentication for user-specific data and writes; auth:none is a review risk. Keep only for private testing pending review and migration.
- Test two-user isolation, expired tokens, CSRF, reauthentication, deletion retry, session revocation, and absence of sensitive logs.
- Privacy draft reflects actual expiry: 24h default access, save-link extension and daily physical cleanup. A strict 24h deletion promise requires a separate retention redesign and verification.
- References: https://developers.openai.com/plugins/build/auth and https://developers.openai.com/plugins/deploy/submission

## 0.5.0 implementation update

The account page provides per-request password reauthentication, view/export and explicit profile deletion. No browser session token is issued. The account API enforces same-origin JSON requests, rate limits, verified JWT subject and no-store responses. Entire-account deletion remains a separate release gate, as does email verification, OAuth, and provider-session revocation verification. Temporary provider sign-out is best effort. Verify in staging; do not use production credentials for tests. The original guest expiry is now fixed; daily physical cleanup is still separate from access expiry.
