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
