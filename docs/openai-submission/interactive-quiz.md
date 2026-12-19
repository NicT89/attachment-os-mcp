# Attachment OS v1 acceptance checklist

Server 1.0.0 and private plugin 1.1.0 have independent versions. The plugin
also supports the prior widget while rollout is pending. No migration is needed.

## Data flow

The resource uses a versioned URI. Eight stable item IDs determine the two
original scales regardless of presentation order. A frequency response selects
a contextual prompt. Context and frequency determine the next unvisited theme.
Identical paths may repeat. Context changes guidance and never numeric scores.
Skipping a core item leaves its scale incomplete. Editing from review keeps
the other committed answers and replaces the edited item's context.
The map and report are educational. Do not infer a clinical diagnosis.

The widget uses in-memory state. Only the two totals go to scoring. Sharing
sends core responses, contextual choices and scores to the current conversation
after an explicit click. Journal notes, completion and manual edits are excluded.
Changing an answer clears dependent edits and progress. Voice responses are
conversation data. No microphone access or audio capture in the component.

## Verification

1. Run the database-free checks in README and the separate staging checks in
   [RELEASING](../RELEASING.md). Verify the guest/account flows on disposable data.
2. In a private test connection, discover seven tools and the versioned HTML.
   Start with a bare plugin mention. Confirm one welcome and a clickable first
   question. Compare Rarely and Often, and different follow-up choices. Use
   Back, Skip, Edit and Cancel restart. Verify keyboard, phone and dark mode.
3. In canonical item order, [2,0,2,1,2,1,1,0] yields 58.3 and 16.7.
   Review the map and script, change partner preference, edit the guide, check
   days 1 and 30 and revisit the plan. Verify no automatic profile or chat calls.
4. Verify local fallback, rejected and duplicate chat requests, explicit handoff,
   and exclusion of notes and guide edits. Test Live start and same-chat switch
   where supported. Never assume unshared widget state is available to Voice.
5. After approved deployment, refresh the connection and test in a fresh chat
   before recording the release. Follow video-hosting.md. Guest credential
   review risks remain separate from this feature.
