# Interactive attachment questionnaire (0.6.0)

The MCP Apps standard is used for the component resource and host bridge.
The new read-only `open_attachment_quiz` tool returns eight questions plus
four options for clients that do not render UI, and links to the self-contained
`ui://attachment-os/quiz-v1.html` resource. There are no third-party scripts,
asset/network domains, profile calls, credentials, cookies, or local storage
in the component. It has no access to the guest key. Existing profile tools
and their authentication are unchanged; the quiz does not solve earlier
bearer-key review risks.

## Skill package update after staging and deployment
In the private Attachment OS skill (plugin 1.0.4), replace the first paragraph
of Stage 1 with:

> When the participant asks to begin their reflection or start the questionnaire,
> call `open_attachment_quiz` if available. Do not print duplicate questions
> or ask them to type responses. Wait for the participant to calculate results
> and select Continue to personalized report. That action sends their confirmed
> answers and scores into ChatGPT. Continue with scoring interpretation and
> adaptive exploration, preserving the scores and skips. If the tool is not
> available or the participant says the component did not render, present the
> eight numbered questions below with selectable text controls when supported,
> otherwise as text. Allow skipping and restarting. Do not save automatically.

Keep Stage 2–7 requirements, including privacy/consent and the educational
disclaimer. For a server-confirmed result, use those scores, not a second tool
call. If the participant reports local calculation, distinguish it from a
server call. If necessary, call the score tool with only the two totals.
Do not categorize incomplete scales. Never import past conversations to fill
skipped items. Do not assume a new guest session or saved profile.
Update the first marketplace positive test's expected tool to
`open_attachment_quiz` followed by `score_attachment_reflection` when the user
calculates scores, and add a new release note. Bump the plugin package to 1.0.5
when preparing the new ZIP or private-plugin update. Do not change the private
plugin ahead of the tested server deployment: it still points to production.

## Database-free verification
- `node --experimental-strip-types --test scripts/quiz-widget-test.mjs` tests
  real DOM control events with a deterministic mock of the MCP Apps parent.
- `npm run typecheck && npm run build`.
- `node scripts/quiz-mcp-test.mjs` starts the built server without database
  credentials and checks tools/list, resources/list, resources/read, no-auth
  quiz start, scoring and malformed input. Neither test uses production data.

## Owner's staging/live acceptance checklist
1. Use a disposable staging Neon branch and follow docs/RELEASING.md for all
   guest and security DB tests. No migration is required.
2. Connect the staging MCP endpoint in the MCP Inspector and then in a
   separate private ChatGPT test plugin. Refresh the connection to discover
   the seventh tool and the UI resource. Verify the registered application
   domain and review the widget CSP metadata.
3. Prompt "Start my attachment reflection." Verify the actual embedded
   widget, all keyboard/touch selection states, back/edit/skip, restart,
   progress, wrapping on mobile and review. No answer should be preselected.
4. Use fictional answers [2,0,2,1,2,1,1,0]. Score should be anxiety 58.3,
   avoidance 16.7 (display 58 and 17), with a plotted point. Repeat with a
   skipped anxiety item: no full anxiety score or map.
5. Click Calculate results and verify the tool call includes only totals.
   No profile tool should be called. Click Continue to personalized report
   and verify that exactly one user-initiated chat message contains the
   reviewed selections, then adaptive follow-ups, a full report and 30-day
   plan. No guest session or saving without explicit consent.
6. Test a missing widget/host bridge and ensure the chat-based fallback works.
   Try a rejected tool call and verify the result is explicitly labeled as
   calculated locally, not a server-confirmed score. Try a denied report
   message and verify no false success or automatic retry.
7. After owner approves the PR and deployment and refreshes the private
   plugin, record an authentic screen demo. The existing illustrated promo
   remains valid marketing but is not evidence of a live component.
