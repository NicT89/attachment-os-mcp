# Changelog

Every release of the Attachment OS MCP server. The version is set in
`package.json` and reported by the server as `serverInfo.version`. See
`docs/RELEASING.md` for the rules.

## [1.2.3]

- Add a safety pause and age-appropriate guidance in the quiz, report and plan.
- Explain sharing, retention, optional speech, plan sync and deletion in the privacy policy.
- Carry forward the explicit tool annotations from 0.6.1. No migration required after 006.

## [1.1.0]

- Five interactive visual chapters, one 30-day tracker and optional progress sharing.
- Consent-based 45-day recovery of practices and checkmarks with migration 006.
- Standalone /reflection with optional speech controls. ChatGPT Live remains host-managed.

### Fixed (also shipped to production as 0.6.1)
- `score_attachment_reflection` and `get_relationship_context` now declare
  `destructiveHint: false`, so every tool states readOnlyHint,
  destructiveHint and openWorldHint explicitly. The MCP test enforces it.

## [1.0.0]

- Adaptive quiz with contextual follow-ups, interactive relationship report,
  editable guide and 30-day practice tracker. No DB migration.
- Explicit chat sharing and optional ChatGPT Live guidance. Stable tool schemas.

## [0.6.0]

### Added
- A dedicated MCP Apps questionnaire resource and new read-only
  `open_attachment_quiz` tool, with eight radio-button questions, progress,
  skip/back/edit/restart, a review step and a score summary with an attachment map.
- Only questionnaire totals are sent to the existing stateless scoring tool.
  Individual selections remain in component memory until the user explicitly
  continues to the personalized report in ChatGPT. No account, guest session,
  or profile is created from the quiz.
- Widget DOM tests and a database-free HTTP MCP contract test in PR verification.

### Changed
- Document the interactive quiz and its privacy boundaries; existing tools and
  their input/output schemas remain unchanged. No database migrations.

## [0.5.1] - 2026-12-15

First production deploy since 0.2.0. Ships everything in 0.3.0, 0.4.0 and 0.5.0.

### Database migrations (apply before deploying)
- `005_account_deletion_requests.sql` (from 0.5.0).

### Changed
- Privacy, terms and support pages are final, not drafts. Contact comes from
  `SUPPORT_EMAIL`. Account removal is completed within 30 days of a request.
- Launch decisions: no OAuth in ChatGPT (guest mode only) and no email
  verification on sign-up.
- Integration tests now cover account closure, the save fence after closure and
  the per-email account rate limit (42 checks).

### Added
- Neon CLI project link (`neon.ts`, `.neon` is git-ignored). Staging tests run
  on a disposable Neon branch; see `docs/RELEASING.md`.

## [0.5.0] - merged, first deployed in 0.5.1

- Add a compile-only PR verification workflow without deployment credentials.
- Add opt-in database security tests for concurrent redemption, replacement and closure isolation; redact guest test output.
- Add authenticated entire-account closure request queue and atomic profile deletion/save fence (migration 005); provider identity removal remains operator-assisted.
- Extend guest integration suite for expiry cap and authenticated account access/deletion.
- Add reauthenticated profile viewing, export and deletion UI/API; account deletion remains operator-assisted pending provider verification.
- Add same-origin save protection, reject expired codes before authentication, and attempt to revoke temporary provider sessions.
- Require JWT expiry and apply no-store/no-referrer security headers to account and save routes.
- Recover previously unmerged responsive frontend, support and reviewer pages.
- Cap save links at original 24-hour guest expiry; clarify daily physical cleanup.
- Document separate public site and backend, and configurable support/video URLs.

## [0.4.0] - merged, first deployed in 0.5.1

- Draft privacy and terms pages and saved-account management proposal.
- Document authentication review risks and launch gates.

## [0.3.0] - merged, first deployed in 0.5.1

Security fixes and preparation for OpenAI plugin review (PR #1, PR #2).

### Database migrations (apply before deploying)
- `003_atomic_claim.sql`: `claim_guest_profile` function.
- `004_rate_limits.sql`: `request_limits` table.

### Changed
- Tool responses no longer include timestamps. `start_guest_session` returns
  only `guestKey`, and `create_save_link` returns only `saveUrl`.
- Saving a report no longer overwrites an existing saved profile. The user
  must tick "Replace my existing saved profile".
- Save links are redeemed in a single database step, so two people can't
  redeem the same link at once.
- The save page preselects "I already have an account" for returning users.
- The scoring tool returns a "not a diagnosis or therapy" disclaimer.

### Added
- Output schemas on all six tools.
- Rate limits: 60 new guest sessions per minute in total, and 30 calls per
  minute per guest session.
- Daily cleanup job at 03:00 UTC (`/api/cleanup`, protected by `CRON_SECRET`).
- `/.well-known/openai-apps-challenge` for OpenAI domain verification (token
  from `OPENAI_APPS_CHALLENGE`).
- Versioning rules (`docs/RELEASING.md`) and this changelog. The server
  version now comes from `package.json`.

## [0.2.0] - 2026-12-08

### Added
- Guest sessions: use the MCP with no sign-in. Guest data expires after 24 hours.
- `create_save_link` and the `/save` page, to save a report to a Neon Auth account.
- Firewall rate limit on `/api/save` (10 per minute per IP).

## [0.1.0] - 2026-12-07

### Added
- First version: MCP server on Vercel with Neon Postgres, with sign-in
  required through Neon Auth.
