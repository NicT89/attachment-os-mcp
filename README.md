# Attachment OS MCP server

A Next.js app on Vercel that serves an MCP server at `/api/mcp`. Anyone can use
it with no sign-in. Each user works in a private guest session, and can create
an account at the end to keep their profile.

- Production: `https://attachment-os.vercel.app/api/mcp`
- Database: Neon Postgres from the Vercel Marketplace
- Accounts: Neon Auth, used only when a guest saves their report

## How guest sessions work

1. `start_guest_session` returns a random `guestKey`. The AI passes it to the
   other tools and keeps it private. Only a SHA-256 hash of the key is stored.
2. Profile data lives in `guest_profiles` under that session. Unsaved guest data
   becomes unreadable after 24 hours. A daily cleanup job (03:00 UTC) physically
   deletes it.
3. `create_save_link` returns a one-time link (valid for one hour) to `/save`.
   There the user creates an account or signs in. Their profile then moves into
   `relationship_profiles` under their account, and the guest session is deleted.
   An existing saved profile is only replaced if the user ticks "replace".

## Tools

| Tool | What it does |
|---|---|
| `open_attachment_quiz` | Opens a dedicated eight-question MCP Apps component; no account needed |
| `start_guest_session` | Starts a private guest session |
| `score_attachment_reflection` | Scores anxiety and avoidance totals (each 0–12, or null if incomplete) |
| `save_relationship_profile` | Replaces the guest's whole profile. Preferences left out are cleared. |
| `get_relationship_context` | Returns only the fields asked for |
| `delete_relationship_profile` | Deletes the profile. Requires `confirmed: true`. |
| `create_save_link` | Creates the link to save the profile to an account |

The AI must get the user's confirmation before replacing or deleting a profile.

### Interactive quiz

When the user asks to start their reflection, call `open_attachment_quiz`.
It links to a self-contained MCP Apps UI resource. Select an answer, navigate
with Next/Back, or skip; review or edit all eight answers before calculating
scores. Individual selections stay in the widget's memory until the user
chooses **Continue to personalized report**, which sends them to the ChatGPT
conversation for adaptive follow-ups and the report. The scoring tool receives
only the two totals. The quiz does not save a profile or start a guest session.

Clients without component support use the tool's text questionnaire; do not
restate the questions when a component is present. See
`docs/openai-submission/interactive-quiz.md` for the release and live test checklist.

## Local development

```sh
npm install
vercel env pull .env.local   # DATABASE_URL, NEON_AUTH_BASE_URL, ...
npm run dev                  # http://localhost:3000/api/mcp
```

Database setup: run the files in `db/migrations/` in order. The `supabase/`
folder is an old reference and is not used.

Run the database-free quiz tests after installing dependencies and building:

```sh
node --experimental-strip-types --test scripts/quiz-widget-test.mjs
npm run build
node scripts/quiz-mcp-test.mjs
```

Test with the MCP Inspector (`npx @modelcontextprotocol/inspector`, Streamable
HTTP, no auth). For the full test, run:

```sh
node scripts/guest-test.mjs http://localhost:3000
```

It covers two separate guests, expired and fake keys, and the save flow. It needs
`DATABASE_URL` in the environment, and it creates one throwaway
`@example.com` account.

## Neon CLI

The project is linked to Neon (`neon.ts`; the `.neon` link file is git-ignored).
Install with `npm install -g neon@latest`, sign in with `neon login`, then for
example `neon branches list`, `neon env pull`, or
`neon neon-auth user delete <user-id>` (account closure, see
`docs/openai-submission/account-closure-runbook.md`).

## Neon Auth setup

- Trusted domains must include `https://attachment-os.vercel.app`. The save page
  calls Neon Auth from the server and sends this address as the Origin.
- Localhost is allowed for local testing. Turn it off before public launch.

## Protection

- Vercel Firewall rate-limits `/api/save` to 10 requests per minute per IP.
- MCP requests come from AI providers' shared servers, so the MCP endpoint is
  rate-limited in code: 60 new guest sessions per minute in total, and 30 calls
  per minute per guest session.
- `/api/cleanup` runs daily from Vercel Cron and requires `CRON_SECRET`.

## Environment variables

Besides the Neon variables: `CRON_SECRET` (cleanup job),
`OPENAI_APPS_CHALLENGE` (the token OpenAI's portal shows during domain
verification), `SUPPORT_EMAIL` (contact shown on the privacy, terms and support
pages) and `REVIEW_VIDEO_URL` (reviewer recording on `/review`).

## Versions and releases

See `CHANGELOG.md` and `docs/RELEASING.md`. Releases are tagged `vX.Y.Z` after
they are deployed.

Never commit `.env.local` or paste access tokens into chat.
